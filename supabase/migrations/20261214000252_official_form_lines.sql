-- FF-11b.3a · Anatomía versionada de los formularios oficiales (Gestión = fuente de verdad de la estructura
-- real: Parte/bloque/línea/etiqueta/flags). Dato, no código: el super-admin la actualiza cuando Hacienda revise,
-- sin deploy (patrón deductions_catalog/fiscal_calendar). Forense la CONSUME para armar la cédula detallada.
-- Seed legal-first = Formulario 480.2 Rev. 06.25 (año contributivo 2025), Partes I–VI. Motor sellado intacto.

create table if not exists public.official_form_lines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id) on delete cascade, -- null = global (curado por super-admin)
  form_code text not null,
  revision text not null,
  fiscal_year int not null,
  parte text not null,
  block text,
  line_no text not null,
  label text not null,
  requires_aup boolean not null default false,
  requires_informativa boolean not null default false,
  kind text,
  sort int not null default 0
);
create unique index if not exists official_form_lines_global_uq
  on public.official_form_lines (form_code, fiscal_year, parte, line_no) where tenant_id is null;
alter table public.official_form_lines enable row level security;
drop policy if exists official_form_lines_read on public.official_form_lines;
create policy official_form_lines_read on public.official_form_lines for select
  using (tenant_id is null or tenant_id = public.current_tenant());
revoke all on public.official_form_lines from anon, authenticated;
grant select on public.official_form_lines to authenticated;
grant all on public.official_form_lines to service_role;

-- Reader (INVOKER, bajo RLS: ve lo global + lo propio). Devuelve la última revisión con fiscal_year <= el pedido
-- (ej. libros 2026 usan la planilla 2025 hasta sembrar la 2026). Estructura pública (no gated por paywall).
create or replace function public.get_official_form_lines(p_form_code text, p_fiscal_year int default null)
returns jsonb language plpgsql stable set search_path = public as $$
declare v_year int; v_rev text; v_lines jsonb;
begin
  select max(fiscal_year) into v_year from public.official_form_lines
    where form_code = p_form_code and fiscal_year <= coalesce(p_fiscal_year, 999999);
  if v_year is null then return jsonb_build_object('state', 'none'); end if;
  select max(revision) into v_rev from public.official_form_lines
    where form_code = p_form_code and fiscal_year = v_year;
  select coalesce(jsonb_agg(jsonb_build_object(
    'parte', parte, 'block', block, 'line_no', line_no, 'label', label,
    'requires_aup', requires_aup, 'requires_informativa', requires_informativa, 'kind', kind) order by sort), '[]'::jsonb)
    into v_lines from public.official_form_lines where form_code = p_form_code and fiscal_year = v_year;
  return jsonb_build_object('state', 'ok', 'form_code', p_form_code, 'fiscal_year', v_year, 'revision', v_rev, 'lines', v_lines);
end; $$;
revoke all on function public.get_official_form_lines(text, int) from public, anon;
grant execute on function public.get_official_form_lines(text, int) to authenticated;

-- Seed 480.2 Rev. 06.25 (2025) — legal-first desde el PDF oficial de Hacienda.
insert into public.official_form_lines (form_code, revision, fiscal_year, parte, block, line_no, label, requires_aup, requires_informativa, kind, sort) values
-- Parte I · Ingreso Bruto de Operaciones
('480.2','Rev. 06.25',2025,'I','A','1','Ventas netas de bienes o productos / Ingresos por construcción de obras',false,false,'income',101),
('480.2','Rev. 06.25',2025,'I','A','2','Menos: Costos de ventas o costos directos de producción (Parte V, línea 7)',false,false,'cogs',102),
('480.2','Rev. 06.25',2025,'I','A','3','Ganancia (o pérdida) bruta de la venta de bienes o productos (L1 menos L2)',false,false,'computed',103),
('480.2','Rev. 06.25',2025,'I','A','5','Subtotal ingreso de venta de bienes (Sume líneas 3 y 4)',false,false,'computed',105),
('480.2','Rev. 06.25',2025,'I','B','6','Ingresos de manufactura',false,false,'income',106),
('480.2','Rev. 06.25',2025,'I','B','10','Subtotal ingreso de manufactura (Sume líneas 8 y 9)',false,false,'computed',110),
('480.2','Rev. 06.25',2025,'I','C','11','Ingreso bruto generado en la venta de servicios',false,false,'income',111),
('480.2','Rev. 06.25',2025,'I','D','12','Ganancia neta de capital (Anejo D Corp, Parte IV, línea 21)',false,false,'income',112),
('480.2','Rev. 06.25',2025,'I','D','14','Renta',false,false,'income',114),
('480.2','Rev. 06.25',2025,'I','D','15','Intereses',false,false,'income',115),
('480.2','Rev. 06.25',2025,'I','D','16','Dividendos de corporaciones',false,false,'income',116),
('480.2','Rev. 06.25',2025,'I','D','21','Regalías',false,false,'income',121),
('480.2','Rev. 06.25',2025,'I','D','25','Ingresos misceláneos (Someta detalle)',false,false,'income',125),
('480.2','Rev. 06.25',2025,'I','D','27','Total de ingresos (Sume líneas 5 y 10 a la 26)',false,false,'total',127),
('480.2','Rev. 06.25',2025,'I','D','29','Total de ingreso después de la exención bajo Ley 135-2014 (L27 menos L28)',false,false,'total',129),
-- Parte II · Deducciones · Bloque A (reportadas en declaraciones informativas)
('480.2','Rev. 06.25',2025,'II','A','1','Compensación a directores (Parte X)',false,true,'deduction',201),
('480.2','Rev. 06.25',2025,'II','A','2','Compensación a oficiales (Parte XI)',false,true,'deduction',202),
('480.2','Rev. 06.25',2025,'II','A','3','Salarios, comisiones y bonificaciones a empleados',false,true,'deduction',203),
('480.2','Rev. 06.25',2025,'II','A','5','Pagos por servicios prestados en Puerto Rico',false,true,'deduction',205),
('480.2','Rev. 06.25',2025,'II','A','6','Pagos por servicios prestados fuera de Puerto Rico',false,true,'deduction',206),
('480.2','Rev. 06.25',2025,'II','A','7','Servicios subcontratados',false,true,'deduction',207),
('480.2','Rev. 06.25',2025,'II','A','8','Alquiler, renta y cánones pagados',false,true,'deduction',208),
('480.2','Rev. 06.25',2025,'II','A','9','Primas de seguro (excepto planes de salud o accidentes)',false,true,'deduction',209),
('480.2','Rev. 06.25',2025,'II','A','10','Servicios de telecomunicaciones',false,true,'deduction',210),
('480.2','Rev. 06.25',2025,'II','A','11','Servicios de internet y televisión por cable o satélite',false,true,'deduction',211),
('480.2','Rev. 06.25',2025,'II','A','13','Anuncios',false,true,'deduction',213),
('480.2','Rev. 06.25',2025,'II','A','14','Regalías',false,true,'deduction',214),
('480.2','Rev. 06.25',2025,'II','A','15','Pagos por herramientas virtuales y tecnológicas y otras suscripciones',false,true,'deduction',215),
('480.2','Rev. 06.25',2025,'II','A','21','Subtotal deducciones reportadas en informativas (Sume líneas 1 a la 20)',false,true,'subtotal',221),
-- Parte II · Bloque B (no reportadas en informativas)
('480.2','Rev. 06.25',2025,'II','B','22','Intereses sobre deudas del negocio (hipotecarios / arrendamiento automóviles / otros)',false,false,'deduction',222),
('480.2','Rev. 06.25',2025,'II','B','23a','Contribución sobre la propiedad (mueble / inmueble)',false,false,'deduction',223),
('480.2','Rev. 06.25',2025,'II','B','23b','Otras contribuciones: patentes, licencias y otros',false,false,'deduction',224),
('480.2','Rev. 06.25',2025,'II','B','23c','Póliza del Fondo del Seguro del Estado',false,false,'deduction',225),
('480.2','Rev. 06.25',2025,'II','B','23d','Impuesto sobre ventas y uso',false,false,'deduction',226),
('480.2','Rev. 06.25',2025,'II','B','24','Depreciación y amortización (Someta Anejo E)',false,false,'deduction',227),
('480.2','Rev. 06.25',2025,'II','B','25','Depreciación para negocios con volumen menor o igual a $3,000,000 (Anejo E1)',false,false,'deduction',228),
('480.2','Rev. 06.25',2025,'II','B','26','Energía eléctrica',false,false,'deduction',229),
('480.2','Rev. 06.25',2025,'II','B','27','Agua y alcantarillado',false,false,'deduction',230),
('480.2','Rev. 06.25',2025,'II','B','28','Aportaciones a planes de salud o accidentes',false,false,'deduction',231),
('480.2','Rev. 06.25',2025,'II','B','29','Seguro social federal (FICA)',false,false,'deduction',232),
('480.2','Rev. 06.25',2025,'II','B','30','Seguro de desempleo',false,false,'deduction',233),
('480.2','Rev. 06.25',2025,'II','B','31','Aportación a planes de pensiones cualificados (Modelo SC 6042)',false,false,'deduction',234),
('480.2','Rev. 06.25',2025,'II','B','34','Subtotal deducciones no reportadas en informativas (Sume líneas 22 a la 33)',false,false,'subtotal',240),
-- Parte II · Bloque C (otras deducciones · requieren AUP o estado financiero auditado)
('480.2','Rev. 06.25',2025,'II','C','35','Gastos de automóviles (millaje)',true,false,'deduction',235),
('480.2','Rev. 06.25',2025,'II','C','36','Gastos de otros vehículos de motor',true,false,'deduction',236),
('480.2','Rev. 06.25',2025,'II','C','37','Reparaciones y mantenimiento',true,false,'deduction',237),
('480.2','Rev. 06.25',2025,'II','C','38','Gastos de viajes',true,false,'deduction',238),
('480.2','Rev. 06.25',2025,'II','C','39','Gastos de comida y entretenimiento',true,false,'deduction',239),
('480.2','Rev. 06.25',2025,'II','C','40','Materiales y efectos de oficina',true,false,'deduction',241),
('480.2','Rev. 06.25',2025,'II','C','41','Materiales utilizados directamente en la industria o negocio',true,false,'deduction',242),
('480.2','Rev. 06.25',2025,'II','C','42','Sellos, comprobantes y aranceles',true,false,'deduction',243),
('480.2','Rev. 06.25',2025,'II','C','43','Cargos de envío y franqueo',true,false,'deduction',244),
('480.2','Rev. 06.25',2025,'II','C','44','Uniformes',true,false,'deduction',245),
('480.2','Rev. 06.25',2025,'II','C','45','Estacionamiento y peaje',true,false,'deduction',246),
('480.2','Rev. 06.25',2025,'II','C','46','Gastos de oficina',true,false,'deduction',247),
('480.2','Rev. 06.25',2025,'II','C','47','Cargos bancarios',true,false,'deduction',248),
('480.2','Rev. 06.25',2025,'II','C','48','Deudas incobrables',true,false,'deduction',249),
('480.2','Rev. 06.25',2025,'II','C','52','Pérdidas ocasionadas por fuego, huracán, otros siniestros o por robo',true,false,'deduction',250),
('480.2','Rev. 06.25',2025,'II','C','53','Cargos de administración',true,false,'deduction',251),
('480.2','Rev. 06.25',2025,'II','C','55','Otras deducciones (Someta detalle)',true,false,'deduction',252),
('480.2','Rev. 06.25',2025,'II','C','57','Subtotal otras deducciones (Sume líneas 35 a la 56)',true,false,'subtotal',253),
('480.2','Rev. 06.25',2025,'II','C','58','Donativos (Someta Anejo CC)',false,false,'deduction',254),
('480.2','Rev. 06.25',2025,'II','C','60','Total de deducciones (Sume líneas 21, 34, 57, 58 y 59)',false,false,'total',260),
-- Parte III · Ingreso Neto Sujeto a Contribución
('480.2','Rev. 06.25',2025,'III',null,'1','Total de ingresos (De la Parte I, línea 29)',false,false,'computed',301),
('480.2','Rev. 06.25',2025,'III',null,'2','Total de deducciones (De la Parte II, línea 60)',false,false,'computed',302),
('480.2','Rev. 06.25',2025,'III',null,'3','Ingreso neto (o pérdida) de operaciones (L1 menos L2)',false,false,'computed',303),
('480.2','Rev. 06.25',2025,'III',null,'11','Ingreso neto (o pérdida) (L9 menos L10)',false,false,'computed',311),
('480.2','Rev. 06.25',2025,'III',null,'13','Ingreso neto sujeto a contribución normal (L11 menos L12)',false,false,'computed',313),
('480.2','Rev. 06.25',2025,'III',null,'15','Ingreso neto sujeto a contribución adicional (L13 menos L14)',false,false,'computed',315),
-- Parte IV · Cómputo de la Contribución (la tasa la aplica el CPA)
('480.2','Rev. 06.25',2025,'IV',null,'1','Contribución normal (Sec. 1022.01 / Anejo X Sec. 1022.07 / Sec. 1092.01 29% / tasa)',false,false,'tax',401),
('480.2','Rev. 06.25',2025,'IV',null,'2','Contribución adicional',false,false,'tax',402),
('480.2','Rev. 06.25',2025,'IV',null,'3','Contribución Total (Sume líneas 1 y 2)',false,false,'tax',403),
('480.2','Rev. 06.25',2025,'IV',null,'16','Responsabilidad Contributiva Total',false,false,'tax',416),
('480.2','Rev. 06.25',2025,'IV',null,'21','Balance (sobrepago o contribución pendiente de pago)',false,false,'tax',421),
-- Parte V · Costo de Ventas
('480.2','Rev. 06.25',2025,'V',null,'1','Inventario al comienzo del año',false,false,'cogs',501),
('480.2','Rev. 06.25',2025,'V',null,'2','Compra de materiales o mercadería',false,false,'cogs',502),
('480.2','Rev. 06.25',2025,'V',null,'3','Jornales directos',false,false,'cogs',503),
('480.2','Rev. 06.25',2025,'V',null,'4','Otros costos directos (De la Parte VI, línea 17)',false,false,'cogs',504),
('480.2','Rev. 06.25',2025,'V',null,'6','Menos: Inventario al finalizar el año',false,false,'cogs',506),
('480.2','Rev. 06.25',2025,'V',null,'7','Total de costos de ventas o costos directos de producción (L5 menos L6)',false,false,'cogs',507),
-- Parte VI · Otros Costos Directos
('480.2','Rev. 06.25',2025,'VI',null,'1','Jornales, sueldos y bonificaciones',false,false,'otherdirect',601),
('480.2','Rev. 06.25',2025,'VI',null,'2','Seguro social federal (FICA)',false,false,'otherdirect',602),
('480.2','Rev. 06.25',2025,'VI',null,'5','Aportaciones a planes de salud o accidentes',false,false,'otherdirect',605),
('480.2','Rev. 06.25',2025,'VI',null,'9','Reparaciones y mantenimiento',false,false,'otherdirect',609),
('480.2','Rev. 06.25',2025,'VI',null,'10','Energía eléctrica',false,false,'otherdirect',610),
('480.2','Rev. 06.25',2025,'VI',null,'12','Renta',false,false,'otherdirect',612),
('480.2','Rev. 06.25',2025,'VI',null,'15','Depreciación (Anejo E / Anejo E1)',false,false,'otherdirect',615),
('480.2','Rev. 06.25',2025,'VI',null,'17','Total otros costos directos (Sume líneas 1 a la 16. Traslade a Parte V, línea 4)',false,false,'otherdirect',617)
on conflict (form_code, fiscal_year, parte, line_no) where tenant_id is null
do update set revision = excluded.revision, block = excluded.block, label = excluded.label,
  requires_aup = excluded.requires_aup, requires_informativa = excluded.requires_informativa,
  kind = excluded.kind, sort = excluded.sort;
