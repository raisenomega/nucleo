-- FF-11c.1 · Anatomía del SC 2915 (Planilla Mensual de Impuesto sobre Ventas y Uso, IVU) en Gestión.
-- Dato, no código: se siembra la estructura real línea-por-línea desde el PDF oficial (Rev. 14 mar 25), para que
-- Forense arme la cédula mensual del IVU detallada por sección/línea/etiqueta. El reader get_official_form_lines
-- (..252) ya es genérico por form_code → NO se toca. Motor sellado intacto (downstream puro). Primer formulario
-- MENSUAL: se ancla al mes real (no al año, a diferencia del 480.2). Partes = número de sección (1..15).
-- kind: income=línea de ventas (destino del clasificador GL→IVU) · base=importaciones/autoconsumo/compras ·
-- computed=total (=) · tax=contribución determinada · credit=ajustes/créditos/pagos.

insert into public.official_form_lines (form_code, revision, fiscal_year, parte, block, line_no, label, requires_aup, requires_informativa, kind, sort) values
-- Sección 1 · Importaciones
('SC 2915','Rev. 14 mar 25',2025,'1',null,'1(a)','Total de partidas tributables importadas para uso (No Inventario) - 10.5%',false,false,'base',101),
('SC 2915','Rev. 14 mar 25',2025,'1',null,'1(b)','Total de partidas tributables importadas para la reventa (Inventario) - 10.5%',false,false,'base',102),
('SC 2915','Rev. 14 mar 25',2025,'1',null,'1(c)','Total de partidas exentas importadas durante el período',false,false,'base',103),
('SC 2915','Rev. 14 mar 25',2025,'1',null,'1(d)','Total de Partidas Importadas Durante el Período (Sume 1a a 1c)',false,false,'computed',104),
-- Sección 2 · Ventas Tributables - Tasa de 10.5%
('SC 2915','Rev. 14 mar 25',2025,'2','A','2(a)(i)','Propiedad mueble tangible atribuible a localidad en PR',false,false,'income',201),
('SC 2915','Rev. 14 mar 25',2025,'2','A','2(a)(ii)','Productos digitales atribuibles a localidad en PR',false,false,'income',202),
('SC 2915','Rev. 14 mar 25',2025,'2','A','2(a)(iii)','Servicios tributables atribuibles a localidad en PR',false,false,'income',203),
('SC 2915','Rev. 14 mar 25',2025,'2','A','2(a)(iv)','Admisiones tributables atribuibles a localidad en PR',false,false,'income',204),
('SC 2915','Rev. 14 mar 25',2025,'2','A','2(a)(v)','Menos: Devoluciones de partidas tributables',false,false,'income',205),
('SC 2915','Rev. 14 mar 25',2025,'2','B','2(b)','Servicios tributables recibidos de comerciantes no residentes de PR',false,false,'income',206),
('SC 2915','Rev. 14 mar 25',2025,'2','C','2(c)(i)','Propiedad mueble tangible no atribuible a localidad en PR / multinivel',false,false,'income',207),
('SC 2915','Rev. 14 mar 25',2025,'2','C','2(c)(ii)','Productos digitales no atribuibles a localidad / multinivel',false,false,'income',208),
('SC 2915','Rev. 14 mar 25',2025,'2','C','2(c)(iii)','Servicios tributables no atribuibles a localidad / multinivel',false,false,'income',209),
('SC 2915','Rev. 14 mar 25',2025,'2','C','2(c)(iv)','Admisiones tributables no atribuibles a localidad / multinivel',false,false,'income',210),
('SC 2915','Rev. 14 mar 25',2025,'2','C','2(c)(v)','Menos: Devoluciones de partidas tributables',false,false,'income',211),
('SC 2915','Rev. 14 mar 25',2025,'2',null,'2(d)','Total de Ventas Tributables - Tasa de 10.5%',false,false,'computed',212),
-- Sección 3 · Ventas Tributables - Tasa de 6%
('SC 2915','Rev. 14 mar 25',2025,'3',null,'3(a)','Ventas tributables sobre alimentos preparados - comerciantes localizados en PR',false,false,'income',301),
('SC 2915','Rev. 14 mar 25',2025,'3',null,'3(b)','Ventas tributables sobre alimentos preparados - comerciantes no localizados en PR',false,false,'income',302),
('SC 2915','Rev. 14 mar 25',2025,'3',null,'3(c)','Total de Ventas Tributables - Tasa de 6%',false,false,'computed',303),
-- Sección 4 · Servicios Tributables a Otros Comerciantes y Servicios Profesionales Designados - Tasa de 4%
('SC 2915','Rev. 14 mar 25',2025,'4',null,'4(a)','Servicios prestados a otros comerciantes en PR',false,false,'income',401),
('SC 2915','Rev. 14 mar 25',2025,'4',null,'4(b)','Servicios recibidos de un comerciante no residente de PR',false,false,'income',402),
('SC 2915','Rev. 14 mar 25',2025,'4',null,'4(c)','Servicios profesionales designados rendidos en PR',false,false,'income',403),
('SC 2915','Rev. 14 mar 25',2025,'4',null,'4(d)','Servicios profesionales designados recibidos de comerciante no residente de PR',false,false,'income',404),
('SC 2915','Rev. 14 mar 25',2025,'4',null,'4(e)','Total de Servicios Tributables - Tasa de 4% (Sume 4a a 4d)',false,false,'computed',405),
-- Sección 5 · Ventas Exentas
('SC 2915','Rev. 14 mar 25',2025,'5',null,'5(a)','Ventas de propiedad mueble tangible exentas',false,false,'income',501),
('SC 2915','Rev. 14 mar 25',2025,'5',null,'5(b)','Ventas de productos digitales exentos',false,false,'income',502),
('SC 2915','Rev. 14 mar 25',2025,'5',null,'5(c)','Ventas de servicios exentos',false,false,'income',503),
('SC 2915','Rev. 14 mar 25',2025,'5',null,'5(d)','Ventas de admisiones exentas',false,false,'income',504),
('SC 2915','Rev. 14 mar 25',2025,'5',null,'5(e)','Menos: Devoluciones de partidas exentas',false,false,'income',505),
('SC 2915','Rev. 14 mar 25',2025,'5',null,'5(f)','Total de Ventas Exentas (Sume 5a a 5d y reste 5e)',false,false,'computed',506),
-- Sección 6 · Ventas de Mercado
('SC 2915','Rev. 14 mar 25',2025,'6',null,'6(a)','Ventas de Mercado de Vendedor con Relevo de Cobro del IVU (Art. 4020.05-4)',false,false,'income',601),
-- Sección 7 · Total de Ventas para el Período
('SC 2915','Rev. 14 mar 25',2025,'7',null,'7(a)','Total de Ventas para el Período (Sume 2d, 3c, 4e, 5f y 6a)',false,false,'computed',701),
-- Sección 8 · Autoconsumo y Uso de Inventario - Tasa de 10.5%
('SC 2915','Rev. 14 mar 25',2025,'8',null,'8(a)','Uso de inventario',false,false,'base',801),
('SC 2915','Rev. 14 mar 25',2025,'8',null,'8(b)','Autoconsumo',false,false,'base',802),
('SC 2915','Rev. 14 mar 25',2025,'8',null,'8(c)','Total Autoconsumo y Uso de Inventario (Sume 8a y 8b)',false,false,'computed',803),
-- Sección 9 · Compras de Productos para la Reventa (Inventario No Importado)
('SC 2915','Rev. 14 mar 25',2025,'9',null,'9(a)','Compras tributables de inventario para la reventa',false,false,'base',901),
('SC 2915','Rev. 14 mar 25',2025,'9',null,'9(b)','Compras exentas de inventario para la reventa',false,false,'base',902),
('SC 2915','Rev. 14 mar 25',2025,'9',null,'9(c)','Total de Compras de Productos para la Reventa (Sume 9a y 9b)',false,false,'computed',903),
-- Sección 10 · Contribución Determinada
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(a)','Contribución sobre importaciones para uso (No Inventario) - 10.5% (1a x 10.5%)',false,false,'tax',1001),
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(b)','Contribución sobre importaciones para reventa (Inventario) - 10.5% (1b x 10.5%)',false,false,'tax',1002),
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(c)','Contribución sobre ventas tributables - 10.5% (2d x 10.5%)',false,false,'tax',1003),
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(d)','Contribución sobre ventas tributables - 6% (3c x 6%)',false,false,'tax',1004),
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(e)','Contribución sobre servicios a otros comerciantes y profesionales designados - 4% (4e x 4%)',false,false,'tax',1005),
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(f)','Contribución sobre uso de inventario y autoconsumo - 10.5% (8c x 10.5%)',false,false,'tax',1006),
('SC 2915','Rev. 14 mar 25',2025,'10',null,'10(g)','Total de Contribución Determinada (Sume 10a a 10f)',false,false,'computed',1007),
-- Sección 11 · Ajustes Durante el Período
('SC 2915','Rev. 14 mar 25',2025,'11',null,'11(a)','Menos: Crédito por ventas de propiedad del comerciante durante el período',false,false,'credit',1101),
('SC 2915','Rev. 14 mar 25',2025,'11',null,'11(b)','Menos: Crédito por cuentas incobrables durante el período',false,false,'credit',1102),
-- Sección 12 · Créditos Generados Durante el Período
('SC 2915','Rev. 14 mar 25',2025,'12',null,'12(a)','Menos: Créditos por impuestos pagados en la importación de inventario para la reventa',false,false,'credit',1201),
('SC 2915','Rev. 14 mar 25',2025,'12',null,'12(b)','Menos: Créditos por impuestos pagados a un comerciante en compras de inventario para la reventa',false,false,'credit',1202),
-- Sección 13 · Responsabilidad Contributiva Neta de Créditos
('SC 2915','Rev. 14 mar 25',2025,'13',null,'13','Responsabilidad Contributiva Neta de Créditos (10g menos 11a, 11b, 12a y 12b)',false,false,'tax',1301),
-- Sección 14 · Total de Impuesto Municipal a Pagar
('SC 2915','Rev. 14 mar 25',2025,'14',null,'14(a)','Impuesto municipal en ventas no atribuibles a localidad / multinivel (1%)',false,false,'tax',1401),
('SC 2915','Rev. 14 mar 25',2025,'14',null,'14(b)','Impuesto municipal en alimentos preparados de comerciantes no localizados en PR (1%)',false,false,'tax',1402),
('SC 2915','Rev. 14 mar 25',2025,'14',null,'14(c)','Impuesto municipal en partidas importadas para uso (No Inventario) (1%)',false,false,'tax',1403),
('SC 2915','Rev. 14 mar 25',2025,'14',null,'14(d)','Impuesto municipal en ventas atribuibles a localidad en PR (Anejo 7)',false,false,'tax',1404),
('SC 2915','Rev. 14 mar 25',2025,'14',null,'14(e)','Total de Impuesto Municipal a Pagar (Sume 14a a 14d)',false,false,'computed',1405),
-- Sección 15 · Cantidad de Impuesto a Pagar para el Período
('SC 2915','Rev. 14 mar 25',2025,'15',null,'15(a)','Impuesto determinado para el período (Sume 13 y 14e)',false,false,'tax',1501),
('SC 2915','Rev. 14 mar 25',2025,'15',null,'15(b)','Menos: Pagos efectuados durante el período',false,false,'credit',1502),
('SC 2915','Rev. 14 mar 25',2025,'15',null,'15(c)','Menos: Depósitos efectuados durante el período',false,false,'credit',1503),
('SC 2915','Rev. 14 mar 25',2025,'15',null,'15(d)','Cantidad del Impuesto a Pagar sin considerar arrastre de créditos y sobrepagos (15a menos 15b y 15c)',false,false,'computed',1504)
on conflict (form_code, fiscal_year, parte, line_no) where tenant_id is null
do update set revision = excluded.revision, block = excluded.block, label = excluded.label,
  requires_aup = excluded.requires_aup, requires_informativa = excluded.requires_informativa,
  kind = excluded.kind, sort = excluded.sort;
