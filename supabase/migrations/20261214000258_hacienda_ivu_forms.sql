-- FF-11a.5 · Ampliación del catálogo global: área de IVU del Departamento de Hacienda PR (SURI). Legal-first:
-- códigos + nombres + enlaces del repositorio IVU de hacienda.pr.gov (área IVU, 11 formas vigentes, leídas del sitio).
-- Alcance = IVU completo (decisión del dueño), excluyendo SC 2915 (ya en catálogo, piloto fillable) y SC 2788.
-- fillable=false → entradas de catálogo (NO entran al chip Borradores; aparecen en /official-forms y Documentos).
-- Global (tenant_id NULL) → todos los tenants PR por RLS. authority='Departamento de Hacienda PR (SURI)' (como SC 2915).
-- Idempotente por code (no re-inserta si ya existe). La página no muestra año de revisión para estas formas →
-- description='IVU' (honesto, sin año fabricado). Nombres truncados reconstruidos del slug oficial + confirmación.
-- Motor forense sellado intacto (downstream puro).
insert into public.official_forms (jurisdiction, category, code, name, authority, frequency, source_url, description, fillable, active)
select v.* from (values
  ('PR','IVU','SC 2915 D','Planilla Mensual de Impuesto sobre Importaciones','Departamento de Hacienda PR (SURI)','monthly','https://hacienda.pr.gov/documentos/planilla-mensual-de-impuesto-sobre-importaciones-tax-imports-monthly-return','IVU',false,true),
  ('PR','IVU','SC 2970 A','Declaración de Uso sobre Importación de Bienes y Servicios (No Comerciantes)','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/declaracion-de-uso-sobre-importacion-de-bienes-y-servicios-no-comerciantes-declaration-use-imports-goods-and-services-non-merchants','IVU',false,true),
  ('PR','IVU','SC 2970','Declaración de Importación','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/declaracion-de-importacion-declaration-imports','IVU',false,true),
  ('PR','IVU','SC 2916','Certificado de Compras Exentas y de Servicios Sujetos al IVU-Especial de 4% (Propiedad Mueble Tangible, Servicios Exentos y Servicios Sujetos al IVU-Especial de 4%)','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/certificado-de-compras-exentas-y-de-servicios-sujetos-al-ivu-especial-de-4-propiedad-mueble-tangible-servicios-exentos-y-servicios-sujetos-al-ivu-especial-de-4','IVU',false,true),
  ('PR','IVU','SC 2920','Declaración de compra para un contrato calificado otorgado en virtud de una subasta','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/declaracion-de-compra-para-un-contrato-calificado-otorgado-en-virtud-de-una-subasta-purchase-declaration-qualified-contract-granted-under-auction','IVU',false,true),
  ('PR','IVU','SC 2921','Solicitud de certificación de contrato calificado sujeto al Impuesto sobre Ventas y Uso','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/solicitud-de-certificacion-de-contrato-calificado-sujeto-al-impuesto-sobre-ventas-y-uso-application-certification-qualified-contracts-subject-sales-and-use-tax','IVU',false,true),
  ('PR','IVU','SC 2921 A','Solicitud de Prórroga para Contratos Calificados Preexistentes en Virtud de un Proyecto de Edificación','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/solicitud-de-prorroga-para-contratos-calificados-preexistentes-en-virtud-de-un-proyecto-de-edificacion-extension-request-qualified-preexisting-contract','IVU',false,true),
  ('PR','IVU','SC 2975','Detalle de compras bajo el contrato calificado','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/detalle-de-compras-bajo-el-contrato-calificado-detail-purchases-under-qualified-contract','IVU',false,true),
  ('PR','IVU','SC 2945','Solicitud para excluir el número de participación de IVU Loto en el recibo emitido por un terminal fiscal instalado en los puntos de venta de las entidades religiosas o educativas','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/solicitud-para-excluir-el-numero-de-participacion-de-ivu-loto-en-el-recibo-emitido-por-un-terminal-fiscal-instalado-en-los-puntos-de-venta-de-las-entidades','IVU',false,true),
  ('PR','IVU','SC 2948A','Entrega de terminal fiscal','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/entrega-de-terminal-fiscal','IVU',false,true),
  ('PR','IVU','SC 2951','Solicitud para Eximir a los Artesanos del Requisito de Instalar un Terminal Fiscal bajo el Programa de Fiscalización del Impuesto sobre Ventas y Uso (IVU Loto)','Departamento de Hacienda PR (SURI)','event','https://hacienda.pr.gov/documentos/solicitud-para-eximir-los-artesanos-del-requisito-de-instalar-un-terminal-fiscal-bajo-el-programa-de-fiscalizacion-ivu-loto','IVU',false,true)
) as v(jurisdiction, category, code, name, authority, frequency, source_url, description, fillable, active)
where not exists (
  select 1 from public.official_forms o where o.code = v.code
);
