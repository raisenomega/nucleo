-- DEMO-SEED S2a · CRM: leads (3 años por fuente, con embudo) + gasto de campañas (marketing_expenses).
-- marketing_leads NO tiene tenant_id (es del sitio NÚCLEO) → se salta. leads/marketing_expenses son del tenant.
-- No postea al GL (pre-venta / tracking). Corre en FASE 2 (claims del dueño).

create or replace function public._demo_leads(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.leads (tenant_id, contact_name, phone, email, city, service_requested, quoted_price,
    lead_source, temperature, status, attended_by, call_date, created_by, created_at)
  select _tenant,
    (array['José','María','Carlos','Luis','Ana','Pedro','Rosa','Juan','Miguel','Carmen','Héctor','Luz'])[(1+floor(random()*12))::int]||' '||
    (array['Rivera','Torres','Rodríguez','Santiago','Ramos','Colón','Díaz','Ortiz','Vega','Pérez','Figueroa','Cruz'])[(1+floor(random()*12))::int],
    '787-'||lpad((200+floor(random()*700))::int::text,3,'0')||'-'||lpad(floor(random()*10000)::int::text,4,'0'),
    'lead'||g||'@gmail.com',
    (array['Bayamón','Caguas','Carolina','Ponce','Mayagüez','Arecibo','Guaynabo','Toa Baja','Humacao','San Juan'])[(1+floor(random()*10))::int],
    (array['Cemento a granel para proyecto','Losas y pisos para obra','Materiales de construcción surtido','Instalación sanitaria completa','Varilla y block para estructura','Pega y boquilla para piso'])[(1+floor(random()*6))::int],
    round((500 + random()*9000)::numeric, 2),
    (array['Facebook','Google','Referidos','WhatsApp','Instagram','Evento'])[(1+floor(random()*6))::int],
    (array['hot','warm','cold','warm','cold'])[(1+floor(random()*5))::int],
    (array['new','contacted','qualified','archived','qualified','archived','contacted'])[(1+floor(random()*7))::int],
    _actor, dt.d::date, _actor, dt.d
  from generate_series(1,440) g
  cross join lateral (select (now() - (random()*950||' days')::interval) as d) dt;
end $fn$;
revoke execute on function public._demo_leads(uuid,uuid) from public, anon, authenticated;

create or replace function public._demo_marketing(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.marketing_expenses (tenant_id, channel, expense_date, amount, description, campaign_name, created_by, created_at)
  select _tenant, ch.channel, (r.m + ch.day), round(r.rev * ch.pct, 2), ch.descr, ch.camp, _actor, (r.m + ch.day)::timestamptz
  from (select date_trunc('month',created_at)::date as m, sum(subtotal) as rev from public.invoices where tenant_id=_tenant group by 1) r
  cross join (values
    ('Facebook Ads',0.008,5,'Campaña de materiales en Facebook','Materiales Wudy FB'),
    ('Google Ads',0.007,7,'Google Ads — búsqueda de materiales','Wudy Search'),
    ('Instagram Ads',0.003,10,'Showcase de productos en Instagram','Wudy IG'),
    ('WhatsApp',0.002,12,'Difusión y remarketing por WhatsApp','Wudy WhatsApp')
  ) ch(channel,pct,day,descr,camp);
end $fn$;
revoke execute on function public._demo_marketing(uuid,uuid) from public, anon, authenticated;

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
  perform public._demo_expenses(_tenant, _actor);
  perform public._demo_payroll(_tenant, _actor);
  perform public._demo_leads(_tenant, _actor);
  perform public._demo_marketing(_tenant, _actor);
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0+S1+S3+S5+S2a · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
