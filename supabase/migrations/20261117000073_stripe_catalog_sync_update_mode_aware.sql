-- sync_catalog_to_stripe — A) ACTUALIZAR, B) MODE-AWARE, C) solo catálogo de cliente.
--
-- A) Antes solo CREABA lo que faltaba (continue si ya existía) → un cambio de precio/nombre en el
--    landing nunca llegaba a Stripe. Ahora también ACTUALIZA: nombre (PATCH product) y precio
--    (los Price de Stripe son INMUTABLES → crea price nuevo, lo pone como default y archiva el viejo).
-- B) stripe_product_map ahora es MODE-AWARE (stripe_test_mode): el mismo producto puede tener un mapping
--    de TEST y otro de LIVE con ids de Stripe distintos. El sync opera SOLO sobre el modo activo del tenant,
--    así el catálogo LIVE se llena de cero cuando pasás a producción (antes el mapping de TEST lo bloqueaba).
-- C) Deja de empujar inventory_items (materiales al COSTO: bolsas, brea, brocha…) al catálogo de cliente.
--    Solo productos de landing PUBLICADOS con precio de venta > 0. Esto además saca al sync del muro de
--    statement_timeout=8s del rol authenticated (36 ítems × 2+ llamadas HTTP en serie no cabían en 8s).
--
-- Motor de cobro: el checkout arma price_data INLINE y NO lee este mapa. Esto es el ESPEJO del catálogo
-- en el Dashboard de Stripe. Idempotente; un error por-ítem NO aborta el resto y queda visible en el retorno.

-- ── Esquema: modo + último estado sincronizado (para detectar qué cambió) ──
alter table public.stripe_product_map
  add column if not exists stripe_test_mode boolean not null default true,
  add column if not exists synced_name text,
  add column if not exists synced_amount bigint;

-- Unicidad MODE-AWARE: el mismo item puede existir en TEST y en LIVE a la vez.
alter table public.stripe_product_map drop constraint if exists stripe_product_map_tenant_id_inventory_item_id_key;
alter table public.stripe_product_map drop constraint if exists stripe_product_map_tenant_id_landing_product_id_key;
create unique index if not exists uq_spm_tenant_inv_mode  on public.stripe_product_map(tenant_id, inventory_item_id,  stripe_test_mode) where inventory_item_id  is not null;
create unique index if not exists uq_spm_tenant_land_mode on public.stripe_product_map(tenant_id, landing_product_id, stripe_test_mode) where landing_product_id is not null;

create or replace function public.sync_catalog_to_stripe()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare
  _t uuid := current_tenant();
  _name text; _sk text; _mode boolean;
  _created int := 0; _updated int := 0; _errs jsonb := '[]'::jsonb;
  r record; _m record; _st int; _resp text; _prod text; _price text; _amount bigint;
  _namechg boolean; _pricechg boolean;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_secret_vault_name, stripe_test_mode into _name, _mode
    from public.tenant_payment_config where tenant_id=_t and stripe_enabled;
  if _name is null then return jsonb_build_object('error','stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name=_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;

  -- authenticated trae statement_timeout=8s; el sync hace varias llamadas HTTP en serie. Lo ampliamos
  -- localmente (best-effort) para no abortar a mitad y dejar productos huérfanos en Stripe sin mapping.
  begin perform set_config('statement_timeout','115000', true); exception when others then null; end;

  update public.tenant_payment_config set catalog_sync_status='syncing', updated_at=now() where tenant_id=_t;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');

  -- Solo catálogo de CLIENTE: landing publicado con precio > 0 (C).
  for r in (select id, name, coalesce(price,0) price
              from public.tenant_landing_products
             where tenant_id=_t and is_published and coalesce(price,0) > 0) loop
    _amount := round(r.price*100)::bigint;
    select * into _m from public.stripe_product_map
      where tenant_id=_t and stripe_test_mode=_mode and landing_product_id=r.id limit 1;
    begin
      if _m.id is null then
        -- CREAR (no existe en este modo): product+price en 1 llamada, luego default_price.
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
        -- ACTUALIZAR (ya existe en este modo): solo lo que cambió.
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
          -- Price inmutable en Stripe: nuevo price → default=nuevo → archivar viejo (en ese orden:
          -- Stripe PROHÍBE archivar el default price, por eso se cambia el default antes).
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

  update public.tenant_payment_config set catalog_last_synced_at=now(),
    catalog_sync_status=case when jsonb_array_length(_errs)=0 then 'completed' else 'failed' end,
    catalog_sync_error=nullif(_errs::text,'[]'), updated_at=now() where tenant_id=_t;
  return jsonb_build_object('created',_created,'updated',_updated,'errors',_errs);
end $fn$;

revoke execute on function public.sync_catalog_to_stripe() from public, anon;
grant  execute on function public.sync_catalog_to_stripe() to authenticated;
