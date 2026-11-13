-- ============================================================================
-- ECONOMIC AGENT CENTER · Seed del catálogo (Rebanada 3)
--   Los 21 agentes en 5 mesas. Fuente: docs-nucleo/AGENTES-NUCLEO-FUENTE-VERDAD.md §3
--   + Economic_agente_center.md §2-6. model_tier = tier (el ID exacto se fija al construir).
--   persona/dependencies se completan cuando se construya cada agente (rebanadas por mesa).
--   icon = nombre de icono lucide (PascalCase); NUNCA emoji. Idempotente: ON CONFLICT DO NOTHING.
-- ============================================================================

begin;

insert into public.agents_catalog
  (code, name_es, name_en, mesa, description_es, model_tier, pricing_monthly, bundle_tier, icon, sort_order)
values
  -- Mesa 1 · Finanzas y Fiscal (7)
  ('cfo_virtual','CFO Virtual','Virtual CFO','finanzas_fiscal','Estrategia de capital, forecast 30/60/90 y benchmarking. Solo sugiere, nunca escribe.','opus',199,'{professional,enterprise}','TrendingUp',1),
  ('contralor','Contralor','Controller','finanzas_fiscal','Cierre mensual GAAP, estados oficiales, políticas; aprueba asientos grandes (con firma humana).','sonnet',149,'{professional,enterprise}','ClipboardList',2),
  ('auditor_interno','Auditor Interno','Internal Auditor','finanzas_fiscal','Detecta fraude y anomalías (determinista); Risk Score; reporta solo al dueño. Solo flag.','opus',179,'{enterprise}','Search',3),
  ('contador','Contador','Bookkeeper','finanzas_fiscal','Registra y categoriza, OCR de recibos, reconcilia banco. Autónomo bajo $500, confirma arriba.','haiku',79,'{starter,professional,enterprise}','Calculator',4),
  ('oficial_rentas','Oficial de Rentas Internas','Tax Officer','finanzas_fiscal','Hacienda/IRS/SURI: planillas y calendario fiscal (cómputo determinista). Prepara, nunca radica.','sonnet',149,'{starter,professional,enterprise}','Landmark',5),
  ('collector','Agente de Cobros','Collector','finanzas_fiscal','Recupera cuentas por cobrar: dunning multicanal, planes de pago, flag a legal con aprobación.','sonnet',99,'{starter,professional,enterprise}','HandCoins',6),
  ('treasury','Treasury & Cash','Treasury & Cash','finanzas_fiscal','Cash day-to-day, runway, sweep, inversión conservadora. Recomienda; nunca mueve dinero.','sonnet',79,'{professional,enterprise}','Banknote',7),
  -- Mesa 2 · Comercial (3)
  ('vendedor','Vendedor IA','AI Sales Rep','comercial','Convierte leads 24/7, califica, cotiza y agenda/cierra. Descuentos y deals grandes con aprobación.','sonnet',129,'{starter,professional,enterprise}','ShoppingCart',8),
  ('customer_success','Customer Success','Customer Success','comercial','Retiene y expande: churn risk, NPS, up/cross-sell. Descuentos de retención con aprobación.','sonnet',89,'{professional,enterprise}','HeartHandshake',9),
  ('credit_intel','Credit Intelligence','Credit Intelligence','comercial','Evalúa crédito pre-términos con motor determinista (deny/net/cap). Conservador por defecto.','sonnet',59,'{professional,enterprise}','Gauge',10),
  -- Mesa 3 · Operaciones (6)
  ('coo_virtual','COO Virtual','Virtual COO','operaciones','Orquestador operativo: coordina agentes vía A2A y da el pulse. No ejecuta tareas directas.','opus',169,'{enterprise}','Compass',11),
  ('despachador','Despachador','Dispatcher','operaciones','Rutas óptimas, asigna choferes, evidencia por foto (Vision), mantenimiento. Autónomo operacional.','sonnet',119,'{professional,enterprise}','Truck',12),
  ('hr_manager','HR Manager','HR Manager','operaciones','Reclutamiento, onboarding, coaching y compliance laboral PR. Recomienda; nunca contrata/despide.','sonnet',119,'{professional,enterprise}','Users',13),
  ('procurement','Procurement','Procurement','operaciones','Vendors: anomalías de pricing, alternativos, contratos por vencer. Solo recomienda.','sonnet',79,'{professional,enterprise}','ShoppingBag',14),
  ('inventario','Inventario','Inventory','operaciones','Stock bajo por consumo, demanda, EOQ y merma. Sugiere; merma alta se flag al Auditor.','sonnet',69,'{professional,enterprise}','Boxes',15),
  ('safety','Safety','Safety','operaciones','Patrones de incidentes, OSHA/PROSHA, EPP. Bloqueo por regla (certificación vencida = fecha).','sonnet',59,'{enterprise}','HardHat',16),
  -- Mesa 4 · Compliance y Regulatorio (3)
  ('legal_pr','Legal / Compliance PR','Legal / Compliance PR','compliance','Patente, CFSE, DTOP, DRNA, licencias, contratos PR. Advisory (no asesoría legal vinculante).','opus',109,'{professional,enterprise}','Scale',17),
  ('aduanas_pr','Aduanas e Importaciones PR','Customs & Imports PR','compliance','CBP + Hacienda, HTSUS, duty, ISF 10+2, Jones Act. Prepara; nunca firma ni radica.','sonnet',139,'{professional,enterprise}','Ship',18),
  ('geopolitica','Geopolítica / Trade Risk','Geopolitics / Trade Risk','compliance','Tariffs, sanciones, riesgo de proveedor por industria. Alerta con fuentes citadas.','opus',129,'{enterprise}','Globe',19),
  -- Mesa 5 · Inteligencia Estratégica (2)
  ('benchmark','Benchmark / Vertical Intelligence','Benchmark / Vertical Intelligence','inteligencia','Compara al tenant vs su vertical con datos anónimos cross-tenant. Solo reporta.','opus',89,'{professional,enterprise}','BarChart3',20),
  ('ma_valuation','M&A / Valuation','M&A / Valuation','inteligencia','Valora el negocio (múltiplos EBITDA PR), data room, upside. Reporta indicativo.','opus',99,'{enterprise}','Briefcase',21)
on conflict (code) do nothing;

commit;

-- ROLLBACK: delete from public.agents_catalog where code in (
--   'cfo_virtual','contralor','auditor_interno','contador','oficial_rentas','collector','treasury',
--   'vendedor','customer_success','credit_intel','coo_virtual','despachador','hr_manager','procurement',
--   'inventario','safety','legal_pr','aduanas_pr','geopolitica','benchmark','ma_valuation');
