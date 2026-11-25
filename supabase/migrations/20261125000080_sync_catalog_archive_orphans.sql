-- Sync auto-limpiante: "Sincronizar catálogo" ahora ADEMÁS archiva en Stripe todo producto ACTIVO que NO
-- esté en el catálogo publicado del tenant (mapa). Motivo (hallado 2026-11-25, foto del dueño): Stripe TEST
-- tenía 32 productos pero solo deben estar los 4 landing; los ~28 de más eran inventory_items que una versión
-- VIEJA del sync (pre-migr 73) empujó y que migr 73 dejó de empujar pero nunca limpió → huérfanos.
--
-- El sync creaba/actualizaba pero NUNCA quitaba lo que sobra. Ahora, tras crear/actualizar, lista los productos
-- activos de Stripe (paginado) y ARCHIVA (active=false) los que no están en stripe_product_map. Stripe PROHÍBE
-- DELETE de productos con precios/historial → archivar es lo correcto: salen del catálogo activo, es reversible,
-- y NO afecta suscripciones/cargos existentes. Aislado por modo (la secret key del modo solo lista ese modo) →
-- limpia TEST ahora y, en LIVE (que arranca vacío), se mantiene espejo exacto. Junta huérfanos de todas las
-- páginas ANTES de archivar, para no mutar la lista mientras pagina. Idempotente (ya archivado = no reaparece).
-- Resto de la fn idéntico (create/update + price inmutable + map mode-aware). Devuelve también 'archived'.

create or replace function public.sync_catalog_to_stripe()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $function$
declare
  _t uuid := current_tenant();
  _name text; _sk text; _mode boolean;
  _created int := 0; _updated int := 0; _errs jsonb := '[]'::jsonb;
  r record; _m record; _st int; _resp text; _prod text; _price text; _amount bigint;
  _namechg boolean; _pricechg boolean;
  _keep text[]; _orphans text[] := '{}'; _starting text := null; _hasmore boolean := true; _list jsonb; _pid text; _archived int := 0;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_secret_vault_name, stripe_test_mode into _name, _mode
    from public.tenant_payment_config where tenant_id=_t and stripe_enabled;
  if _name is null then return jsonb_build_object('error','stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name=_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;

  begin perform set_config('statement_timeout','115000', true); exception when others then null; end;

  update public.tenant_payment_config set catalog_sync_status='syncing', updated_at=now() where tenant_id=_t;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');

  -- Solo catálogo de CLIENTE: landing publicado con precio > 0.
  for r in (select id, name, coalesce(price,0) price
              from public.tenant_landing_products
             where tenant_id=_t and is_published and coalesce(price,0) > 0) loop
    _amount := round(r.price*100)::bigint;
    select * into _m from public.stripe_product_map
      where tenant_id=_t and stripe_test_mode=_mode and landing_product_id=r.id limit 1;
    begin
      if _m.id is null then
        select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/prices',
          array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
          'currency=usd&unit_amount='||_amount||'&product_data[name]='||public._urlencode(r.name))::http_request);
        if _st <> 200 then _errs := _errs || jsonb_build_object('item',r.name,'op','create','error',_resp); continue; end if;
        _price := (_resp::jsonb)->>'id'; _prod := (_resp::jsonb)->>'product';
        perform http(('POST','https://api.stripe.com/v1/products/'||_prod,
          array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
          'default_price='||_price)::http_request);
        insert into public.stripe_product_map(tenant_id, landing_product_id, stripe_product_id, stripe_price_id, stripe_test_mode, synced_name, synced_amount, last_synced_at)
          values(_t, r.id, _prod, _price, _mode, r.name, _amount, now());
        _created := _created + 1;
      else
        _prod := _m.stripe_product_id;
        _namechg  := coalesce(_m.synced_name,'')  is distinct from r.name;
        _pricechg := coalesce(_m.synced_amount,-1) is distinct from _amount;
        if _namechg then
          select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/products/'||_prod,
            array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
            'name='||public._urlencode(r.name))::http_request);
          if _st <> 200 then _errs := _errs || jsonb_build_object('item',r.name,'op','name','error',_resp); continue; end if;
        end if;
        if _pricechg then
          select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/prices',
            array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
            'currency=usd&unit_amount='||_amount||'&product='||_prod)::http_request);
          if _st <> 200 then _errs := _errs || jsonb_build_object('item',r.name,'op','price','error',_resp); continue; end if;
          _price := (_resp::jsonb)->>'id';
          perform http(('POST','https://api.stripe.com/v1/products/'||_prod,
            array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
            'default_price='||_price)::http_request);
          begin perform http(('POST','https://api.stripe.com/v1/prices/'||_m.stripe_price_id,
            array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
            'active=false')::http_request);
          exception when others then null; end;
        end if;
        if _namechg or _pricechg then
          update public.stripe_product_map
             set synced_name=r.name, synced_amount=_amount,
                 stripe_price_id=case when _pricechg then _price else stripe_price_id end,
                 last_synced_at=now()
           where id=_m.id;
          _updated := _updated + 1;
        end if;
      end if;
    exception when others then _errs := _errs || jsonb_build_object('item',r.name,'error',sqlerrm); end;
  end loop;

  -- AUTO-LIMPIEZA: archiva lo que no está en el mapa. Junta huérfanos (paginado) y luego archiva.
  select coalesce(array_agg(stripe_product_id),'{}') into _keep
    from public.stripe_product_map where tenant_id=_t and stripe_test_mode=_mode;
  begin
    while _hasmore loop
      select content into _resp from http(('GET',
        'https://api.stripe.com/v1/products?active=true&limit=100'||case when _starting is not null then '&starting_after='||_starting else '' end,
        array[http_header('Authorization','Bearer '||_sk)], null, null)::http_request);
      _list := _resp::jsonb;
      for _pid in select value->>'id' from jsonb_array_elements(coalesce(_list->'data','[]'::jsonb)) loop
        _starting := _pid;
        if not (_pid = any(_keep)) then _orphans := _orphans || _pid; end if;
      end loop;
      _hasmore := coalesce((_list->>'has_more')::boolean, false);
    end loop;
    foreach _pid in array _orphans loop
      perform http(('POST','https://api.stripe.com/v1/products/'||_pid,
        array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded','active=false')::http_request);
      _archived := _archived + 1;
    end loop;
  exception when others then _errs := _errs || jsonb_build_object('op','archive_orphans','error',sqlerrm); end;

  update public.tenant_payment_config set catalog_last_synced_at=now(),
    catalog_sync_status=case when jsonb_array_length(_errs)=0 then 'completed' else 'failed' end,
    catalog_sync_error=nullif(_errs::text,'[]'), updated_at=now() where tenant_id=_t;
  return jsonb_build_object('created',_created,'updated',_updated,'archived',_archived,'errors',_errs);
end $function$;
