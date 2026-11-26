-- DEMO-SEED S1 · Maestros de Wudy Solutions LLC (materiales de construcción).
-- Clientes B2B, proveedores, unidades, almacenes, categorías, catálogo (materiales/servicios/paquetes),
-- inventario (derivado del catálogo) y stock por almacén, activos (camiones/montacargas).
-- NO incluye empleados (profiles.id es FK a auth.users → sub-paso aparte). Corre en FASE 1 (replica mode).

create or replace function public._demo_masters(_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _wh uuid;
begin
  -- Unidades de medida
  insert into public.units_of_measure (tenant_id, name, abbreviation, uom_group, is_default) values
    (_tenant,'Unidad','ud','count',true),(_tenant,'Saco','sc','weight',false),(_tenant,'Caja','cja','count',false),
    (_tenant,'Yarda cúbica','yd3','volume',false),(_tenant,'Galón','gal','volume',false),(_tenant,'Cubeta','cub','count',false),
    (_tenant,'Metro cuadrado','m2','area',false),(_tenant,'Pie lineal','ft','length',false);

  -- Almacenes
  insert into public.warehouses (tenant_id, name, code, address, is_default) values
    (_tenant,'Almacén Central Bayamón','WH-BAY','Carr. 2 Km 15.4, Bayamón, PR 00959',true),
    (_tenant,'Sucursal Caguas','WH-CAG','Ave. Luis Muñoz Marín, Caguas, PR 00725',false),
    (_tenant,'Patio de Agregados','WH-PAT','Carr. 865, Toa Baja, PR 00949',false);
  select id into _wh from public.warehouses where tenant_id=_tenant and is_default limit 1;

  -- Categorías (materiales = product; servicios = service)
  insert into public.tenant_landing_categories (tenant_id, slug, name, category_type, display_order) values
    (_tenant,'cemento-agregados','Cemento y Agregados','product',1),(_tenant,'pisos-losas','Pisos y Losas','product',2),
    (_tenant,'sanitarios','Sanitarios','product',3),(_tenant,'pegas-selladores','Pegas y Selladores','product',4),
    (_tenant,'blocks','Blocks y Bloques','product',5),(_tenant,'acero-varilla','Acero y Varilla','product',6),
    (_tenant,'plomeria','Plomería','product',7),(_tenant,'electrico','Eléctrico','product',8),
    (_tenant,'pintura','Pintura','product',9),(_tenant,'herramientas','Herramientas','product',10),
    (_tenant,'servicios','Servicios de Obra','service',11);

  -- Proveedores
  insert into public.inventory_suppliers (tenant_id, name, contact_name, phone, email, payment_terms, lead_time_days, primary_category, country, state, credit_limit, is_active) values
    (_tenant,'Cemex Puerto Rico','Ventas Industriales','787-653-4000','industrial@cemexpr.com','net_30',3,'Cemento','PR','PR',80000,true),
    (_tenant,'Argos USVI & PR','Carlos Méndez','787-776-2000','pedidos@argos.com','net_30',5,'Cemento','PR','PR',60000,true),
    (_tenant,'Cerámicas del Caribe','Lourdes Ruiz','787-790-1200','ventas@ceramicascaribe.com','net_15',7,'Pisos','PR','PR',40000,true),
    (_tenant,'Importadora Sanitaria PR','José Figueroa','787-764-8800','compras@isanitaria.com','net_30',10,'Sanitarios','PR','PR',35000,true),
    (_tenant,'Aceros Nacionales','Depto. Ventas','787-842-3300','acero@aceronacional.com','net_30',4,'Acero','PR','PR',70000,true),
    (_tenant,'Agregados La Montaña','Ramón Ortiz','787-891-5050','patio@agregadoslm.com','immediate',1,'Agregados','PR','PR',20000,true),
    (_tenant,'Plomería Industrial Corp','Marta Vega','787-720-4040','ventas@plomeriaind.com','net_15',6,'Plomería','PR','PR',25000,true),
    (_tenant,'Eléctricos del Este','Luis Soto','787-852-7070','pedidos@electricoseste.com','net_15',6,'Eléctrico','PR','PR',22000,true),
    (_tenant,'Pinturas Tropical','Ana Rivera','787-767-9090','ventas@pinturastropical.com','net_30',5,'Pintura','PR','PR',18000,true),
    (_tenant,'Herramientas Boricua','Pedro Colón','787-748-1616','compras@herramientasbor.com','net_15',8,'Herramientas','PR','PR',15000,true);

  -- Catálogo de materiales (slug = sku en minúscula; precios mayoristas PR reales)
  insert into public.tenant_landing_products (tenant_id, category_id, slug, sku, name, short_description, price, tax_rate, track_inventory, stock_quantity, is_active, is_published, is_featured, display_order, created_at)
  select _tenant, cat.id, lower(m.sku), m.sku, m.name, m.descr, m.price, 11.5, true, m.stock, true, true, m.feat, m.ord,
    now() - (random()*680||' days')::interval
  from (values
    ('Cemento Portland Gris 94lb','cemento-agregados','Saco de cemento Portland Tipo I, 94 lb.',11.50,'CEM-PG94',420,true,1),
    ('Cemento Portland Blanco 94lb','cemento-agregados','Cemento blanco para acabados, 94 lb.',18.95,'CEM-PB94',120,false,2),
    ('Mortero premezclado 60lb','cemento-agregados','Mezcla lista para pega y repello, 60 lb.',7.25,'CEM-MOR60',300,false,3),
    ('Arena de río (yarda³)','cemento-agregados','Arena lavada de río por yarda cúbica.',38.00,'AGR-ARE',90,false,4),
    ('Gravilla 3/4" (yarda³)','cemento-agregados','Piedra triturada 3/4 por yarda cúbica.',42.00,'AGR-GRA',85,false,5),
    ('Losa cerámica 12x12 (caja)','pisos-losas','Caja de 15 piezas, piso cerámico 12x12.',19.99,'LOS-C1212',260,true,6),
    ('Losa porcelanato 24x24 (caja)','pisos-losas','Caja de 4 piezas, porcelanato rectificado.',34.50,'LOS-P2424',180,true,7),
    ('Piso vinílico SPC (caja)','pisos-losas','Caja 20 p/ft², click waterproof.',42.00,'LOS-SPC',140,false,8),
    ('Boquilla / Grout 25lb','pisos-losas','Sellador de juntas, 25 lb.',14.25,'LOS-GRT25',160,false,9),
    ('Inodoro una pieza elongado','sanitarios','Inodoro elongado de una pieza, bajo consumo.',168.00,'SAN-IN1',55,true,10),
    ('Inodoro dos piezas','sanitarios','Inodoro estándar dos piezas.',92.50,'SAN-IN2',80,false,11),
    ('Lavamanos con pedestal','sanitarios','Lavamanos de porcelana con pedestal.',78.00,'SAN-LVP',60,false,12),
    ('Lavamanos empotrable','sanitarios','Lavamanos para empotrar en tope.',54.00,'SAN-LVE',70,false,13),
    ('Juego de grifería de baño','sanitarios','Set de grifería cromada para baño.',49.99,'SAN-GRF',95,false,14),
    ('Thinset / Pega gris 50lb','pegas-selladores','Pega para losa, gris, 50 lb.',13.50,'PEG-TS50',340,true,15),
    ('Pega blanca premium 50lb','pegas-selladores','Pega blanca para porcelanato, 50 lb.',17.80,'PEG-PB50',210,false,16),
    ('Sellador acrílico (galón)','pegas-selladores','Sellador acrílico multiuso, 1 gal.',22.00,'PEG-SEL1',110,false,17),
    ('Silicón transparente (tubo)','pegas-selladores','Silicón 100% transparente, tubo.',5.25,'PEG-SIL',400,false,18),
    ('Block de hormigón 6"','blocks','Bloque de hormigón 6 pulgadas.',1.35,'BLK-6',5200,true,19),
    ('Block de hormigón 8"','blocks','Bloque de hormigón 8 pulgadas.',1.65,'BLK-8',4800,false,20),
    ('Block ornamental','blocks','Bloque ornamental para rejas y verjas.',2.10,'BLK-ORN',1600,false,21),
    ('Varilla #3 (3/8") 20ft','acero-varilla','Varilla corrugada #3, 20 pies.',6.75,'ACE-V3',900,true,22),
    ('Varilla #4 (1/2") 20ft','acero-varilla','Varilla corrugada #4, 20 pies.',8.90,'ACE-V4',760,true,23),
    ('Malla electrosoldada 6x6','acero-varilla','Panel de malla 6x6 para losas.',89.00,'ACE-MAL',120,false,24),
    ('Tubo PVC 4" sanitario (20ft)','plomeria','Tubo PVC 4 pulgadas sanitario.',18.50,'PLO-PVC4',240,false,25),
    ('Tubo PVC 1/2" presión (20ft)','plomeria','Tubo PVC 1/2 presión, 20 pies.',4.95,'PLO-PVC12',520,false,26),
    ('Codo PVC 4"','plomeria','Codo PVC sanitario 4 pulgadas.',2.25,'PLO-COD4',800,false,27),
    ('Llave de paso 1/2"','plomeria','Válvula de paso de 1/2 pulgada.',7.80,'PLO-LLP',300,false,28),
    ('Cable THHN #12 (100ft)','electrico','Rollo de cable THHN #12, 100 pies.',42.00,'ELE-C12',160,false,29),
    ('Tubo EMT 1/2" (10ft)','electrico','Tubo metálico EMT 1/2, 10 pies.',6.50,'ELE-EMT12',380,false,30),
    ('Caja eléctrica 4x4','electrico','Caja metálica 4x4 para instalaciones.',1.95,'ELE-CJA',640,false,31),
    ('Pintura látex interior (galón)','pintura','Pintura látex lavable interior, 1 gal.',26.99,'PIN-LAT1',150,true,32),
    ('Pintura látex exterior (cubeta 5gal)','pintura','Pintura exterior premium, cubeta 5 gal.',118.00,'PIN-EXT5',70,false,33),
    ('Sellador de concreto (galón)','pintura','Sellador impermeabilizante de concreto.',31.50,'PIN-SEL1',90,false,34),
    ('Carretilla de construcción','herramientas','Carretilla 6 ft³ para obra.',79.00,'HER-CAR',45,false,35),
    ('Cubeta de mezcla 5gal','herramientas','Cubeta plástica de 5 galones.',4.25,'HER-CUB',500,false,36)
  ) as m(name,cat_slug,descr,price,sku,stock,feat,ord)
  join public.tenant_landing_categories cat on cat.tenant_id=_tenant and cat.slug=m.cat_slug;

  -- Inventario interno derivado del catálogo (costo ~62% del precio) + stock en almacén principal
  insert into public.inventory_items (tenant_id, name, sku, unit_cost, avg_cost, stock, min_stock, reorder_point, reorder_qty, landing_product_id, created_at)
  select _tenant, p.name, p.sku, round(p.price*0.62,2), round(p.price*0.62,2), p.stock_quantity,
    greatest(round(p.stock_quantity*0.15),5), greatest(round(p.stock_quantity*0.20)::int,8), greatest(round(p.stock_quantity*0.50)::int,20),
    p.id, p.created_at
  from public.tenant_landing_products p where p.tenant_id=_tenant;

  insert into public.inventory_stock (tenant_id, item_id, warehouse_id, quantity, min_stock, reorder_point)
  select _tenant, i.id, _wh, i.stock, i.min_stock, coalesce(i.reorder_point,0)
  from public.inventory_items i where i.tenant_id=_tenant;

  -- Servicios de obra
  insert into public.tenant_landing_services (tenant_id, category_id, slug, name, short_description, pricing_type, price, price_unit, requires_scheduling, is_active, is_featured, display_order)
  select _tenant, cat.id, s.slug, s.name, s.descr, s.ptype, s.price, s.punit, true, true, s.feat, s.ord
  from (values
    ('flete-entrega','Flete / Entrega a obra','Entrega con camión propio a tu obra en toda la isla.','fixed',75.00,'por viaje',true,1),
    ('corte-losa','Corte de losa a medida','Corte de losa y porcelanato a medida.','fixed',2.50,'por corte',false,2),
    ('alquiler-mezcladora','Alquiler de mezcladora','Mezcladora de concreto por día.','starting_from',45.00,'por día',false,3),
    ('montacargas-obra','Montacargas a obra','Servicio de montacargas en sitio.','starting_from',120.00,'por día',true,4),
    ('mezcla-concreto','Mezcla de concreto a pedido','Concreto premezclado según especificación.','quote_required',null,null,false,5)
  ) as s(slug,name,descr,ptype,price,punit,feat,ord)
  join public.tenant_landing_categories cat on cat.tenant_id=_tenant and cat.slug='servicios';

  -- Paquetes de obra
  insert into public.tenant_landing_packages (tenant_id, slug, name, short_description, price, compare_at_price, is_active, is_published, is_featured, display_order) values
    (_tenant,'kit-bano-completo','Kit Baño Completo','Inodoro + lavamanos + grifería + pega y accesorios.',320.00,389.00,true,true,true,1),
    (_tenant,'paquete-piso-50m2','Paquete Piso 50m²','Losa + pega + boquilla para 50 metros cuadrados.',1150.00,1340.00,true,true,true,2),
    (_tenant,'combo-estructura','Combo Estructura','Cemento + varilla + block para zapata y columnas.',890.00,980.00,true,true,false,3),
    (_tenant,'starter-ferreteria','Starter Ferretería (reventa)','Surtido inicial para ferretería que revende.',2400.00,2850.00,true,true,false,4);

  -- Activos (flota + equipo)
  insert into public.tenant_assets (tenant_id, name, asset_type, category, brand, model, purchase_date, purchase_price, current_value, depreciation_method, depreciation_years, condition, status, gps_enabled, is_active) values
    (_tenant,'Camión de carga Isuzu NPR','vehicle','Flota','Isuzu','NPR 2021','2021-03-10',62000,44000,'straight_line',7,'good','active',true,true),
    (_tenant,'Camión volteo Mack Granite','vehicle','Flota','Mack','Granite 2019','2019-06-01',118000,78000,'straight_line',10,'good','active',true,true),
    (_tenant,'Camioneta Ford F-250','vehicle','Flota','Ford','F-250 2022','2022-01-20',48000,40000,'straight_line',7,'good','active',true,true),
    (_tenant,'Camión plancha Hino 268','vehicle','Flota','Hino','268 2020','2020-09-15',74000,52000,'straight_line',10,'good','active',true,true),
    (_tenant,'Montacargas Toyota 8FGU25','equipment','Almacén','Toyota','8FGU25','2020-02-11',31000,21000,'straight_line',8,'good','active',false,true),
    (_tenant,'Montacargas Hyster H50FT','equipment','Almacén','Hyster','H50FT','2018-11-05',28000,16000,'straight_line',8,'fair','active',false,true),
    (_tenant,'Mezcladora Multiquip MC94S','equipment','Equipo','Multiquip','MC94S','2021-07-22',4200,2800,'straight_line',5,'good','active',false,true),
    (_tenant,'Generador Honda EG7000','equipment','Equipo','Honda','EG7000','2022-04-18',3800,2600,'straight_line',5,'good','active',false,true);

  -- Clientes B2B (ferreterías, contratistas, desarrolladores) — generados con variedad
  insert into public.customer_profiles (tenant_id, display_name, company_name, full_name, email, phone, city, state, customer_type, source, credit_limit, payment_terms, is_active, created_at)
  select _tenant, co.cname, co.cname,
    (array['José','María','Carlos','Luis','Ana','Pedro','Rosa','Juan','Miguel','Carmen','Héctor','Luz'])[(1+floor(random()*12))::int]||' '||
    (array['Rivera','Torres','Rodríguez','Santiago','Ramos','Colón','Díaz','Ortiz','Vega','Pérez','Figueroa','Cruz'])[(1+floor(random()*12))::int],
    'compras'||g||'@'||lower(regexp_replace(co.cname,'[^a-zA-Z0-9]','','g'))||'.com',
    '787-'||lpad((200+floor(random()*700))::int::text,3,'0')||'-'||lpad(floor(random()*10000)::int::text,4,'0'),
    (array['Bayamón','Caguas','Carolina','Ponce','Mayagüez','Arecibo','Guaynabo','Toa Baja','Humacao','San Juan','Cayey','Manatí'])[(1+floor(random()*12))::int],
    'PR','business',
    (array['manual','lead','landing_order','portal'])[(1+floor(random()*4))::int],
    (array[5000,10000,15000,25000,40000,60000])[(1+floor(random()*6))::int],
    (array['net_30','net_15','immediate','net_30','net_30'])[(1+floor(random()*5))::int],
    true, now() - (random()*900||' days')::interval
  from generate_series(1,64) g
  cross join lateral (select
    (array['Ferretería','Constructora','Materiales','Distribuidora','Desarrollos','Hormigones','Proyectos','Edificaciones'])[(1+floor(random()*8))::int]||' '||
    (array['del Caribe','Boricua','Borinquen','Las Palmas','San Rafael','La Montaña','Costa Dorada','El Yunque','Central','Caguax','Atlántico','Tres Monjitas'])[(1+floor(random()*12))::int]||' '||
    (array['LLC','Inc','Corp','SE'])[(1+floor(random()*4))::int] as cname) co;
end $fn$;
revoke execute on function public._demo_masters(uuid) from public, anon, authenticated;

-- Orquestador: agrega _demo_masters en FASE 1 (replica mode, sin GL).
create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant);
  perform public._demo_foundation(_tenant);
  perform public._demo_masters(_tenant);       -- S1
  set local session_replication_role = 'origin';
  -- FASE 2 (transacciones con GL) — se agrega en S3:
  -- perform public._demo_crm(_tenant);         -- S2
  -- perform public._demo_sales(_tenant);       -- S3
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0 fundación + S1 maestros · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
