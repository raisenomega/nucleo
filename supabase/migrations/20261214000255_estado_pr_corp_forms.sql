-- FF-11a.3 · Catálogo global de formularios del Departamento de Estado de PR (corporaciones). Legal-first:
-- nombres + enlaces EXACTOS de https://www.estado.pr.gov/formularios-para-corporaciones (52 formularios, 7 grupos).
-- Son trámites de REGISTRO corporativo (no planillas de Hacienda) → fillable=false (NO entran al chip Borradores
-- de Forense; aparecen en el catálogo /official-forms y Documentos). Global (tenant_id NULL) → todos los tenants
-- PR por RLS. Sin código oficial (la página no muestra códigos). Idempotente: no re-inserta por (jurisdiction,
-- category, name). Descripción = costo capturado de la página. Motor sellado intacto.
insert into public.official_forms (jurisdiction, category, name, authority, frequency, source_url, description, fillable, active)
select v.* from (values
  -- 1 · Solicitudes de Registro
  ('PR','Registro','Corporación con fines de lucro','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/1-CORPREG01.pdf','Costo: $150.00',false,true),
  ('PR','Registro','Corporación sin fines de lucro','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/2-CORPREG02.pdf','Costo: $5.00',false,true),
  ('PR','Registro','Corporación foránea - Certificado de autorización para hacer negocios','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/3-CORPREG03.pdf','Costo: $150.00 o $5.00',false,true),
  ('PR','Registro','Corporación íntima','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/4-CORPREG04.pdf','Costo: $150.00',false,true),
  ('PR','Registro','Corporación profesional','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/5-CORPREG05.pdf','Costo: $150.00',false,true),
  ('PR','Registro','Sociedad de responsabilidad limitada','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/6-CORPREG06.pdf','Costo: $110.00',false,true),
  -- 2 · Informes Anuales
  ('PR','Informe Anual','Informe anual de corporaciones Con Fines','Departamento de Estado de Puerto Rico','annual','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/7-CORPINF01.pdf','Costo: $150.00',false,true),
  ('PR','Informe Anual','Informe anual de corporaciones Sin Fines','Departamento de Estado de Puerto Rico','annual','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/8-CORPINF02.pdf','Costo: $5.00',false,true),
  ('PR','Informe Anual','Certificación de Corporación con fines de lucro de no estar sujeto a requisito de someter Estado Financiero Auditado','Departamento de Estado de Puerto Rico','annual','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/50-CORPAud.pdf','Costo: $0.00',false,true),
  ('PR','Informe Anual','Informe anual de corporaciones profesionales','Departamento de Estado de Puerto Rico','annual','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/9-CORPINF03.pdf','Costo: $150.00',false,true),
  ('PR','Informe Anual','Informe anual de bancos','Departamento de Estado de Puerto Rico','annual','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/10-CORPINF04.pdf','Costo: $100.00',false,true),
  ('PR','Informe Anual','Solicitud de certificado de cumplimiento Con Fines','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/11-CORPINF05.pdf','Costo: $15.00',false,true),
  ('PR','Informe Anual','Solicitud de certificado de cumplimiento Sin Fines','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/11-CORPINF05.pdf','Costo: $0.00',false,true),
  ('PR','Informe Anual','Solicitud de certificado de cumplimiento LLC','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/11-CORPINF05.pdf','Costo: $20.00',false,true),
  -- 3 · Enmiendas
  ('PR','Enmienda','Corporación sin fines de lucro','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/12-CORPENM01.pdf','Costo: $4.00',false,true),
  ('PR','Enmienda','Corporación con fines de lucro - antes de recibirse pagos con cargo al capital','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/13-CORPENM02.pdf','Costo: $20.00',false,true),
  ('PR','Enmienda','Corporación con fines de lucro - después de recibirse pagos con cargo al capital','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/14-CORPENM03.pdf','Costo: $20.00',false,true),
  -- 4 · Disoluciones
  ('PR','Disolución','Corporación con fines de lucro','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/15-CORPDIS01.pdf','Costo: $20.00',false,true),
  ('PR','Disolución','Corporación sin fines de lucro','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/15-CORPDIS01.pdf','Costo: $4.00',false,true),
  ('PR','Disolución','Previa a la emisión de acciones o comienzo de gestión corporativa','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/17-CORPDIS03.pdf','Costo: $20.00',false,true),
  -- 5 · Otras
  ('PR','Otras','Certificado de fusión de corporaciones domésticas','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/18-CORPOTR01.pdf','Costo: CF $60.00',false,true),
  ('PR','Otras','Certificado de renuncia del agente residente con designación de sucesor','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/19-CORPOTR02.pdf','Costo: CF $60.00 / SF $4.00',false,true),
  ('PR','Otras','Certificado de renuncia del agente residente sin designación de sucesor','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/20-CORPOTR03.pdf','Costo: CF $60.00 / SF $4.00',false,true),
  ('PR','Otras','Certificado de cambio de la oficina designada de una corporación','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/21-CORPOTR04.pdf','Costo: CF $60.00 / SF $4.00',false,true),
  ('PR','Otras','Certificado de cambio del agente residente de una corporación','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/22-CORPOTR05.pdf','Costo: CF $60.00 / SF $4.00',false,true),
  ('PR','Otras','Notificación escrita de retiro de sociedad de responsabilidad limitada','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/23-CORPOTR06.pdf','Costo: $20.00',false,true),
  ('PR','Otras','Solicitud de servicios (incluye diferentes servicios)','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPOTR07.pdf','Costo: CF $10.00 / SF $2.00',false,true),
  ('PR','Otras','Certificado de retiro de una corporación foránea','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/25-CORPOTR08.pdf','Costo: CF $20.00 / SF $4.00',false,true),
  ('PR','Otras','Solicitud de renovación de una sociedad de responsabilidad limitada','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/26-CORPOTR09.pdf','Costo: $110.00',false,true),
  ('PR','Otras','Certificado de corrección','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPOTR10.pdf','Costo: $10.00',false,true),
  ('PR','Otras','Certificado de renovación o restauración del certificado de incorporación','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/28-CORPOTR11.pdf','Costo: CF $20.00 / SF $4.00',false,true),
  ('PR','Otras','Certificado de disolución de sociedad de responsabilidad limitada','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/29-CORPOTR12.pdf','Costo: $20.00',false,true),
  ('PR','Otras','Certificado de corrección del certificado de incorporación','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPOTR13.pdf','Costo: CF $10.00 / SF $2.00',false,true),
  ('PR','Otras','Certificado de corrección del certificado de autorización para hacer negocios de una corporación foránea','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPOTR14.pdf','Costo: CF $10.00 / SF $2.00',false,true),
  ('PR','Otras','Solicitud para reserva de nombre corporativo','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/32-CORPOTR15.pdf','Costo: $10.00',false,true),
  -- 6 · Compañía de Responsabilidad Limitada (LLC)
  ('PR','LLC','Certificado de naturalización - corporaciones foráneas no estadounidenses','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/33-CORPLLC01.pdf','Costo: $250.00',false,true),
  ('PR','LLC','Certificado de organización','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/34-CORPLLC02.pdf','Costo: $250.00',false,true),
  ('PR','LLC','Certificado de conversión','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/35-CORPLLC03.pdf','Costo: $25.00',false,true),
  ('PR','LLC','Corporación foránea estadounidense - certificado de autorización para hacer negocios','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/36-CORPLLC04.pdf','Costo: $250.00',false,true),
  ('PR','LLC','Certificado de corrección compañías','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/37-CORPLLC05.pdf','Costo: $50.00',false,true),
  ('PR','LLC','Derecho anual','Departamento de Estado de Puerto Rico','annual','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/38-CORPLLC06.pdf','Costo: $150.00',false,true),
  ('PR','LLC','Certificado de transferencia','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/39-CORPLLC07.pdf','Costo: $50.00',false,true),
  ('PR','LLC','Certificado de transferencia y continuación','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/40-CORPLLC08.pdf','Costo: $50.00',false,true),
  ('PR','LLC','Certificado de disolución','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/41-CORPLLC09.pdf','Costo: $80.00',false,true),
  ('PR','LLC','Certificado de cancelación','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/42-CORPLLC10.pdf','Costo: $50.00',false,true),
  ('PR','LLC','Certificado de enmienda al certificado de organización','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/43-CORPLLC11.pdf','Costo: $80.00',false,true),
  ('PR','LLC','Solicitud para reserva de nombre corporativo','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPLLC12.pdf','Costo: $75.00',false,true),
  ('PR','LLC','Certificado de fusión de compañía de responsabilidad limitada','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/45-CORPLLC13.pdf','Costo: $80.00',false,true),
  -- 7 · Corporación de Beneficio Social
  ('PR','Beneficio Social','Certificado de Autorización de Hacer Negocios','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPBS01.pdf','Costo: $150.00',false,true),
  ('PR','Beneficio Social','Certificado de Autorización para hacer Negocios de una Compañía de Responsabilidad Limitada Con Fin Social','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPBS02.pdf','Costo: $250.00',false,true),
  ('PR','Beneficio Social','Certificado de Organización de una Compañía de Responsabilidad Limitada Con Fin Social','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/CORPBS03.pdf','Costo: $250.00',false,true),
  ('PR','Beneficio Social','Certificado de Incorporación de una Corporación de Beneficio Social','Departamento de Estado de Puerto Rico','event','https://docs.pr.gov/files/Estado/Corporaciones/Formularios/49-CORPBS04.pdf','Costo: $150.00',false,true)
) as v(jurisdiction, category, name, authority, frequency, source_url, description, fillable, active)
where not exists (
  select 1 from public.official_forms o
  where o.jurisdiction = v.jurisdiction and o.category = v.category and o.name = v.name
);
