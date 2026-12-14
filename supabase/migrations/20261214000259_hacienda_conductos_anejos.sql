-- FF-11a.6 · Rebanada dirigida: cerrar gaps de cobertura del catálogo (entidades conducto + anejo 482 vigente).
-- Legal-first: solo formas CONFIRMADAS en el repositorio oficial de Hacienda (leídas del sitio, verbatim + URL).
-- GAP 1 (entidades conducto / pass-through: sociedades y LLC que tributan como sociedad) → 4 formas vigentes 2025:
--   480.2(EC) planilla informativa de ingresos · 480.1(SC) combinada · 482(C) compuesta de dueños individuos ·
--   480.6 EC declaración informativa de participación distribuible.
-- GAP 2 (reconciliación anual de salarios 499R-3) → NO EXISTE vigente (solo históricas 2016/2019, descontinuada) → no se siembra.
-- GAP 3 (anejos de la 482) → el repositorio solo publica suelto 1 vigente: Anejo D3 2024 (venta de residencia principal);
--   los clásicos (A/B/K) van dentro del paquete 482, no sueltos → se siembra solo el D3.
-- fillable=false (catálogo). Global (tenant_id NULL). authority='Departamento de Hacienda PR'. Idempotente por code.
-- Motor forense sellado intacto (downstream puro).
insert into public.official_forms (jurisdiction, category, code, name, authority, frequency, source_url, description, fillable, active)
select v.* from (values
  ('PR','Renta','480.2(EC)','Planilla Informativa sobre Ingresos de Entidades Conducto','Departamento de Hacienda PR','annual','https://hacienda.pr.gov/documentos/2025-planilla-informativa-sobre-ingresos-de-entidades-conducto-para-propositos-informativos-no-utilice-para-rendir-informative-income-tax-return-pass-through','Rev. 2025',false,true),
  ('PR','Renta','480.1(SC)','Planilla Informativa sobre Ingresos de Entidades Conducto - Combinada','Departamento de Hacienda PR','annual','https://hacienda.pr.gov/documentos/2025-planilla-informativa-sobre-ingresos-de-entidades-conducto-combinada-pass-through-entity-informative-income-tax-return-composite','Rev. 2025',false,true),
  ('PR','Renta','482(C)','Planilla Compuesta de Dueños Individuos de Entidades Conducto','Departamento de Hacienda PR','annual','https://hacienda.pr.gov/documentos/2025-planilla-compuesta-duenos-individuos-de-entidades-conducto-composite-return-individual-owners-pass-through-entities','Rev. 2025',false,true),
  ('PR','Informativas','480.6 EC','Declaración Informativa Entidad Conducto - Participación Distribuible de los Dueños en Ingresos, Pérdidas y Créditos','Departamento de Hacienda PR','annual','https://hacienda.pr.gov/documentos/2025-declaracion-informativa-entidad-conducto-participacion-distribuible-de-los-duenos-en-ingresos-perdidas-y-creditos-informative-return-pass-through-entity','Rev. 2025',false,true),
  ('PR','Renta','Anejo D3','Venta o permuta de la residencia principal (Bajo las Secciones 1034.04(m) y 1031.02(a)(16) del Código de Rentas Internas de Puerto Rico de 2011, según enmendado)','Departamento de Hacienda PR','event','https://hacienda.pr.gov/documentos/2024-venta-o-permuta-de-la-residencia-principal-bajo-las-secciones-103404m-y-103102a16-del-codigo-de-rentas-internas-de-puerto-rico-de-2011-segun-enmendado-sale','Rev. 2024',false,true)
) as v(jurisdiction, category, code, name, authority, frequency, source_url, description, fillable, active)
where not exists (
  select 1 from public.official_forms o where o.code = v.code
);
