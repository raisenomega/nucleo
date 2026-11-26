-- DEMO-SEED S5b · Costo de ventas + compras de inventario + pago a proveedores (GL directo vía _gl_post).
-- Da margen bruto realista (~38%) y Cuentas por Pagar. Por mes, sobre el ingreso de las facturas:
--   compra a crédito (Dr 1130 Inventario / Cr 2110 CxP ~65%), COGS (Dr 5100 / Cr 1130 ~62%),
--   pago a proveedores (Dr 2110 / Cr 1119 ~52% → deja ~13% en CxP). Fechas históricas = baseline-protegidas.
-- Corre en FASE 2 (claims del dueño ya seteados por el orquestador → _gl_post funciona).

create or replace function public._demo_cogs(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare r record;
begin
  for r in
    select date_trunc('month', created_at)::date as m, sum(subtotal) as rev
    from public.invoices where tenant_id=_tenant group by 1 order by 1
  loop
    perform public._gl_post(_tenant, r.m, 'Compra de materiales '||to_char(r.m,'Mon YYYY'), 'inventory', gen_random_uuid(),
      jsonb_build_array(
        jsonb_build_object('account_code','1130','debit',round(r.rev*0.65,2),'credit',0,'description','Compra de inventario'),
        jsonb_build_object('account_code','2110','debit',0,'credit',round(r.rev*0.65,2),'description','Cuentas por pagar')
      ), _actor);
    perform public._gl_post(_tenant, r.m, 'Costo de ventas '||to_char(r.m,'Mon YYYY'), 'inventory', gen_random_uuid(),
      jsonb_build_array(
        jsonb_build_object('account_code','5100','debit',round(r.rev*0.62,2),'credit',0,'description','Costo de materiales vendidos'),
        jsonb_build_object('account_code','1130','debit',0,'credit',round(r.rev*0.62,2),'description','Salida de inventario')
      ), _actor);
    perform public._gl_post(_tenant, (r.m + 20), 'Pago a proveedores '||to_char(r.m,'Mon YYYY'), 'bank', gen_random_uuid(),
      jsonb_build_array(
        jsonb_build_object('account_code','2110','debit',round(r.rev*0.52,2),'credit',0,'description','Pago a proveedores'),
        jsonb_build_object('account_code','1119','debit',0,'credit',round(r.rev*0.52,2),'description','Salida de efectivo')
      ), _actor);
  end loop;
end $fn$;
revoke execute on function public._demo_cogs(uuid,uuid) from public, anon, authenticated;

create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean; _actor uuid;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant);
  perform public._demo_foundation(_tenant);
  perform public._demo_masters(_tenant);
  set local session_replication_role = 'origin';
  select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1;
  if _actor is null then raise exception 'El tenant demo no tiene profiles (actor para created_by)'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin','user_role','superadmin')::text, true);
  perform public._demo_sales(_tenant, _actor);
  perform public._demo_cogs(_tenant, _actor);
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0 + S1 + S3 + S5b COGS · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
