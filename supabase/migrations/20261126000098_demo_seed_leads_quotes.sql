-- DEMO-SEED FIX leads + S2b quotes. leads.status VIVO = (new,contacted,quoted,converted,lost) — NO 'archived'.
-- + cotizaciones (quotes + quote_line_items) con status (draft/sent/viewed/accepted/rejected/expired/converted).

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
    (array['new','contacted','contacted','quoted','quoted','quoted','converted','converted','lost','lost'])[(1+floor(random()*10))::int],
    _actor, dt.d::date, _actor, dt.d
  from generate_series(1,440) g
  cross join lateral (select (now() - (random()*950||' days')::interval) as d) dt;
end $fn$;
revoke execute on function public._demo_leads(uuid,uuid) from public, anon, authenticated;

create or replace function public._demo_quotes(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  create temp table _qspec on commit drop as
  select gen_random_uuid() as qid,
    round((800 + random()*14000)::numeric,2) as total,
    row_number() over () as rn,
    (now() - (random()*900||' days')::interval) as d,
    (array['sent','viewed','accepted','converted','rejected','expired','sent','viewed','accepted'])[(1+floor(random()*9))::int] as st
  from generate_series(1,180) g;

  insert into public.quotes (id, tenant_id, quote_number, client_name, customer_id, items, subtotal, tax_total, total, status, valid_until, created_by, created_at, updated_at)
  select q.qid, _tenant, 'COT-'||to_char(q.d,'YYYY')||'-'||lpad(q.rn::text,4,'0'),
    c.display_name, c.id, '[]'::jsonb, q.total, 0, q.total, q.st, (q.d::date + 30), _actor, q.d, q.d
  from _qspec q
  cross join lateral (select id, display_name from public.customer_profiles where tenant_id=_tenant order by random() limit 1) c;

  insert into public.quote_line_items (tenant_id, quote_id, description, quantity, unit_price, tax_pct, line_total, sort, created_at)
  select _tenant, q.qid, 'Materiales de construcción (surtido cotizado)', 1, q.total, 0, q.total, 0, q.d
  from _qspec q;
end $fn$;
revoke execute on function public._demo_quotes(uuid,uuid) from public, anon, authenticated;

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
  perform public._demo_quotes(_tenant, _actor);
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0+S1+S3+S5+S2 · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
