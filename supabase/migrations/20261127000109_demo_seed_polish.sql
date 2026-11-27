-- DEMO-SEED S9 · Pulido final: limpia basura de pruebas (D7: test8/8trstp) + siembra el contenido del
-- landing que quedaba vacío (testimonios, FAQ, reseñas de clientes) para el barrido anti-vacío.
-- FASE 2b (replica). tenant_landing_* y customer_reviews fuera de _keep → idempotentes; las categorías
-- basura viven en _keep (persisten) → el DELETE las quita y se quedan quitadas.

create or replace function public._demo_polish(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  -- D7: basura de pruebas en categorías
  delete from public.categories where tenant_id=_tenant and label in ('test8','8trstp');

  -- Testimonios del landing
  insert into public.tenant_landing_testimonials (tenant_id, client_name, content, is_active, is_featured, display_order)
  select _tenant, x.n, x.c, true, x.f, x.o from (values
    ('Ferretería La Montaña','Wudy nos entrega a tiempo y el cemento siempre llega completo. Los pedidos por la web son un alivio.', true, 1),
    ('Constructora del Valle','El mejor proveedor de materiales de la zona. Precios justos y rutas puntuales.', true, 2),
    ('José Rivera (contratista)','Pido losas y varilla y me llegan el mismo día. El equipo de ruta es serio.', false, 3),
    ('Depósito El Progreso','Nos resolvieron un pedido grande de blocks en 24 horas. Recomendados.', true, 4),
    ('María Santiago','Buen crédito a 30 días y facturas claras. Facilitan mucho la operación.', false, 5),
    ('Obras Caribe LLC','Calidad consistente en cemento y arena. Cero reclamos en el último año.', false, 6)
  ) x(n,c,f,o);

  -- FAQs del landing
  insert into public.tenant_landing_faqs (tenant_id, question, answer, display_order, is_active)
  select _tenant, x.q, x.a, x.o, true from (values
    ('¿Hacen entregas a toda la isla?','Sí, cubrimos Puerto Rico con rutas de distribución propias; el tiempo depende de la zona y la disponibilidad.', 1),
    ('¿Puedo pedir por la web?','Sí. Armas tu pedido en línea y coordinamos la entrega o el recogido en almacén.', 2),
    ('¿Ofrecen crédito?','Sí, a clientes recurrentes con términos net-30 o net-60 según el historial.', 3),
    ('¿Qué materiales manejan?','Cemento, varilla, blocks, losas, arena, pega, sanitarios y más — todo para construcción.', 4),
    ('¿Puedo cuadrar una ruta recurrente?','Sí, para ferreterías y contratistas programamos entregas recurrentes.', 5),
    ('¿Facturan con IVU?','Sí, toda compra se factura conforme a la ley fiscal de Puerto Rico.', 6),
    ('¿Tienen descuentos por volumen?','Sí, para pedidos grandes y cuentas de contratista. Consúltanos.', 7),
    ('¿Cómo pago?','Aceptamos efectivo, transferencia y pago contra entrega según el acuerdo de tu cuenta.', 8)
  ) x(q,a,o);

  -- Reseñas de clientes (ligadas a clientes reales, mayormente 4-5★)
  insert into public.customer_reviews (tenant_id, customer_profile_id, rating, comment, is_public, created_at)
  select _tenant, c.id, (array[5,5,5,4,4,5,4,3,5,4])[(1+floor(random()*10))::int],
    (array['Excelente servicio y entrega puntual.','Buenos precios y material de calidad.','El equipo de ruta siempre cumple.','Pedido completo y a tiempo.','Muy buena atención, volveré a comprar.','Cemento y varilla de primera.','Resolvieron rápido un pedido urgente.'])[(1+floor(random()*7))::int],
    true, now()-(random()*300||' days')::interval
  from (select id from public.customer_profiles where tenant_id=_tenant order by random() limit 22) c;
end $fn$;
revoke execute on function public._demo_polish(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: añade _demo_polish (último de FASE 2b) ──────────────────────
create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean; _actor uuid;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant); perform public._demo_foundation(_tenant); perform public._demo_masters(_tenant);
  set local session_replication_role = 'origin';
  select id into _actor from public.profiles where tenant_id=_tenant and coalesce(email,'') not like '%@wudy.demo' order by created_at limit 1;
  if _actor is null then select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1; end if;
  if _actor is null then raise exception 'El tenant demo no tiene profiles'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin','user_role','superadmin')::text, true);
  perform public._demo_sales(_tenant,_actor); perform public._demo_cogs(_tenant,_actor); perform public._demo_expenses(_tenant,_actor);
  perform public._demo_payroll(_tenant,_actor); perform public._demo_leads(_tenant,_actor); perform public._demo_marketing(_tenant,_actor); perform public._demo_quotes(_tenant,_actor);
  set local session_replication_role = 'replica';
  perform public._demo_hr_roster(_tenant,_actor); perform public._demo_hr_attendance(_tenant,_actor); perform public._demo_hr_leaves(_tenant,_actor);
  perform public._demo_hr_evals(_tenant,_actor); perform public._demo_hr_training(_tenant,_actor); perform public._demo_hr_onboarding(_tenant,_actor); perform public._demo_hr_certs(_tenant,_actor);
  perform public._demo_routes(_tenant,_actor); perform public._demo_sales_orders(_tenant,_actor); perform public._demo_delivery_notes(_tenant,_actor);
  perform public._demo_inventory_movements(_tenant,_actor); perform public._demo_appointments(_tenant,_actor); perform public._demo_income(_tenant,_actor);
  perform public._demo_web_orders(_tenant,_actor); perform public._demo_agents(_tenant,_actor); perform public._demo_customers_link(_tenant,_actor); perform public._demo_polish(_tenant,_actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0-S9 COMPLETO · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
