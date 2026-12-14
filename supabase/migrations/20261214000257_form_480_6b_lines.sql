-- FF-11b.4a · Anatomía del 480.6B y 480.6B.1 (Declaraciones Informativas - Otros Ingresos Sujetos a Retención)
-- en Gestión. Dato, no código: estructura real línea-por-línea transcrita de los PDF oficiales (Rev. 06.26, 2026)
-- leídos del sitio de Hacienda. El reader get_official_form_lines (..252) ya es genérico por form_code → NO se toca.
-- Motor forense sellado intacto (downstream puro). SOLO estructura: el llenador con cifras por-receptor es fase
-- futura (requiere capturar retención + ID contributivo del proveedor; hoy no existen → ver DEUDA).
-- 480.6B = informativa por-receptor (9 clases de ingreso, cada una con columnas Cantidad Pagada / Contribución
-- Retenida). 480.6B.1 = Estado de Reconciliación Anual (Parte I resumen por las 9 clases; Parte II reconciliación
-- mensual Ene-Dic + créditos). Identidad (agente retenedor/receptor) = encabezado, no línea (va en el header builder).
-- kind: income=clase de ingreso/monto · computed=total (=) · credit=crédito.
insert into public.official_form_lines (form_code, revision, fiscal_year, parte, block, line_no, label, requires_aup, requires_informativa, kind, sort) values
-- ===== 480.6B · Clase de Ingreso (9) =====
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'1','Pagos por Indemnización Judicial o Extrajudicial',false,false,'income',1),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'2','Dividendos Sujetos al 15%',false,false,'income',2),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'3','Dividendos Sujetos a Tasa Preferencial bajo Ley Especial',false,false,'income',3),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'4','Remuneración Pagada por Equipos de Deportes de Asociaciones o Federaciones Internacionales',false,false,'income',4),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'5','Intereses bajo la Sección 1023.04 (excepto IRA y Cuenta de Aportación Educativa)',false,false,'income',5),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'6','Intereses bajo la Sección 1023.05(b)',false,false,'income',6),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'7','Dividendos de Ingresos de Fomento Industrial (Ley 8 de 24 de enero de 1987)',false,false,'income',7),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'8','Dividendos Elegibles bajo Decreto de Médico Cualificado',false,false,'income',8),
('480.6B','Rev. 06.26',2026,'Clase de Ingreso',null,'9','Otros Pagos',false,false,'income',9),
-- ===== 480.6B.1 · Parte I - Resumen de los Formularios 480.6B por Clase de Ingreso =====
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','1','Pagos por Indemnización Judicial o Extrajudicial',false,false,'income',101),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','2','Dividendos Sujetos al 15%',false,false,'income',102),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','3','Dividendos Sujetos a Tasa Preferencial bajo Ley Especial',false,false,'income',103),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','4','Remuneración Pagada por Equipos de Deportes de Asociaciones o Federaciones Internacionales',false,false,'income',104),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','5','Intereses bajo la Sección 1023.04 (excepto IRA y Cuenta de Aportación Educativa)',false,false,'income',105),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','6','Intereses bajo la Sección 1023.05(b)',false,false,'income',106),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','7','Dividendos de Ingresos de Fomento Industrial (Ley 8 de 24 de enero de 1987)',false,false,'income',107),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','8','Dividendos Elegibles bajo Decreto de Médico Cualificado',false,false,'income',108),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','9','Otros Pagos',false,false,'income',109),
('480.6B.1','Rev. 06.26',2026,'I','Resumen por Clase de Ingreso','TOTAL','Total',false,false,'computed',110),
-- ===== 480.6B.1 · Parte II - Reconciliación de Contribución Retenida Mensualmente =====
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Ene','Enero',false,false,'income',201),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Feb','Febrero',false,false,'income',202),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Mar','Marzo',false,false,'income',203),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Abr','Abril',false,false,'income',204),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','May','Mayo',false,false,'income',205),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Jun','Junio',false,false,'income',206),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Jul','Julio',false,false,'income',207),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Ago','Agosto',false,false,'income',208),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Sep','Septiembre',false,false,'income',209),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Oct','Octubre',false,false,'income',210),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Nov','Noviembre',false,false,'income',211),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','Dic','Diciembre',false,false,'income',212),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','1','Total',false,false,'computed',213),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','2','Crédito por contribución sobre Dividendos Implícitos (Sección 1062.13)',false,false,'credit',214),
('480.6B.1','Rev. 06.26',2026,'II','Reconciliación Mensual','3','Total de contribución retenida luego del crédito por contribución sobre Dividendos Implícitos',false,false,'computed',215)
on conflict (form_code, fiscal_year, parte, line_no) where tenant_id is null do nothing;
