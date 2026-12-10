-- FEATURE · Agente Web — E.1: crear COTIZACIÓN borrador desde el chat público (origen-chat).
-- SSOT: docs-nucleo/agente-chat.md §2.4.
--
-- Canal ANÓNIMO: el Edge web-agent-chat (service role) ya resolvió el tenant por host; esta RPC
-- recibe el tenant EXPLÍCITO (patrón log_ai_usage_for de C.3) y NO se otorga a anon/authenticated
-- → el browser NO puede llamarla directo, solo el Edge de confianza.
--
-- PRECIOS SERVER-SIDE (REGLA DE ORO: el agente no inventa precios): cada ítem se referencia por su
-- id del catálogo publicado; el precio sale de la tabla, no del modelo. Los totales se calculan acá
-- (Capa 6 — cuarentena/validación de totales). Un ítem sin precio concreto (p. ej. servicio
-- 'quote_required') se RECHAZA (fail-safe) para que el agente avise que se cotiza a medida.
-- La cotización nace status='draft' y aterriza en la lista de Cotizaciones para revisión/envío del
-- negocio. Los IMPUESTOS los ajusta el negocio al revisar (el borrador sale con tax 0).
create or replace function public._public_create_quote(_tenant_id uuid, _payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare
  _name text; _email text; _phone text; _addr text; _note text;
  _ceo uuid; _items jsonb := '[]'::jsonb; _sub numeric := 0; _q uuid;
  _it jsonb; _id uuid; _kind text; _qty numeric; _price numeric; _desc text; _lt numeric;
begin
  if _tenant_id is null then return jsonb_build_object('status','error','code','no_tenant','message','Tenant no resuelto'); end if;
  _name := trim(coalesce(_payload->>'client_name','')); _email := lower(trim(coalesce(_payload->>'client_email','')));
  _phone := trim(coalesce(_payload->>'client_phone','')); _addr := trim(coalesce(_payload->>'client_address',''));
  _note := trim(coalesce(_payload->>'note',''));
  if _name = '' or _email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    return jsonb_build_object('status','error','code','invalid_client','message','Faltan nombre o email válidos'); end if;
  if jsonb_typeof(_payload->'items') <> 'array' or jsonb_array_length(_payload->'items') = 0 then
    return jsonb_build_object('status','error','code','no_items','message','La cotización no tiene ítems'); end if;
  if jsonb_array_length(_payload->'items') > 20 then
    return jsonb_build_object('status','error','code','too_many_items','message','Demasiados ítems'); end if;
  for _it in select value from jsonb_array_elements(_payload->'items') loop
    _id := nullif(_it->>'id','')::uuid; _kind := _it->>'kind'; _qty := coalesce((_it->>'cantidad')::numeric, 0);
    if _id is null or _qty <= 0 then return jsonb_build_object('status','error','code','bad_item','message','Ítem inválido'); end if;
    _price := null; _desc := null;
    if _kind = 'servicio' then
      select name, price into _desc, _price from public.tenant_landing_services
        where id = _id and tenant_id = _tenant_id and is_published and is_active;
    elsif _kind = 'producto' then
      select name, price into _desc, _price from public.tenant_landing_products
        where id = _id and tenant_id = _tenant_id and is_published and is_active;
    elsif _kind = 'paquete' then
      select name, price into _desc, _price from public.tenant_landing_packages
        where id = _id and tenant_id = _tenant_id and is_published and is_active;
    else
      return jsonb_build_object('status','error','code','bad_kind','message','Tipo de ítem inválido'); end if;
    if _desc is null then return jsonb_build_object('status','error','code','item_not_found','message','Ítem no encontrado en el catálogo'); end if;
    if _price is null or _price <= 0 then return jsonb_build_object('status','error','code','item_not_quotable','message', _desc || ' se cotiza a medida'); end if;
    _lt := round(_qty * _price, 2); _sub := _sub + _lt;
    _items := _items || jsonb_build_object('description', _desc, 'quantity', _qty, 'unit_price', _price, 'tax_pct', 0, 'discount_pct', 0, 'line_total', _lt);
  end loop;
  select user_id into _ceo from public.user_roles where tenant_id = _tenant_id and role in ('ceo','superadmin') order by role limit 1;
  if _ceo is null then return jsonb_build_object('status','error','code','no_owner','message','Negocio sin responsable'); end if;
  insert into public.quotes(tenant_id, client_name, client_phone, client_email, client_address, items, subtotal, tax_total, total, status, valid_until, notes, created_by)
    values(_tenant_id, _name, nullif(_phone,''), _email, nullif(_addr,''), _items, _sub, 0, _sub, 'draft', current_date + 15,
      trim(concat_ws(' ', '[Agente Web]', nullif(_note,''))), _ceo)
    returning id into _q;
  return jsonb_build_object('status','ok','quote_id', _q, 'total', _sub);
end $fn$;
revoke all on function public._public_create_quote(uuid, jsonb) from public, anon, authenticated;
grant execute on function public._public_create_quote(uuid, jsonb) to service_role;
