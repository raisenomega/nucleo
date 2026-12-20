-- ============================================================================
-- CERT-STARTER #7 · Versiona los precios/features OFICIALES de la card pública.
--   El precio ($199/$349/$469) y las features vivían SOLO en la DB (editadas a
--   mano ~2026-12-15/16); el seed original (..200) tiene valores viejos ($49/$349
--   sin features actuales). Un entorno nuevo / un reseed REVIERTE la card a lo viejo.
--   Esta migración UPSERTEA por plan_base los 3 tiers EXACTOS del fallback en código
--   (pricing-tiers.ts), haciendo la card reproducible y a prueba de reseed. Idempotente.
--   Precios propios de la plataforma raisen (no marca de cliente). Sin cambio de schema.
-- ============================================================================
begin;

update public.marketing_pricing_tiers set
  name_es = 'Starter', name_en = 'Starter', price = 199, display_order = 1, is_recommended = false, is_active = true,
  tagline_es = 'Vende y atiende clientes con tu marca.',
  tagline_en = 'Sell and serve customers under your brand.',
  features_es = array[
    'Ventas y CRM completo (Leads, Marketing, Cotizaciones, Facturación, Órdenes Web)',
    'Clientes + Portal de clientes', 'Landing white-label', 'Campañas y Analytics del landing',
    'Agente Web IA 24/7', 'Soporte web y Centro de Ayuda', 'Reportes: Ventas + Marketing (PDF)',
    'Usuarios ilimitados, Plantillas, Temas, 2FA'],
  features_en = array[
    'Full Sales & CRM (Leads, Marketing, Quotes, Billing, Web Orders)',
    'Customers + Client Portal', 'White-label landing', 'Landing Campaigns & Analytics',
    '24/7 AI Web Agent', 'Web support and Help Center', 'Reports: Sales + Marketing (PDF)',
    'Unlimited users, Templates, Themes, 2FA']
where plan_base = 'plan_starter';

update public.marketing_pricing_tiers set
  name_es = 'Pro', name_en = 'Pro', price = 349, display_order = 2, is_recommended = true, is_active = true,
  tagline_es = 'La plataforma completa para crecer.',
  tagline_en = 'The complete platform to grow.',
  features_es = array[
    'Todo de Starter, y además:', 'Operaciones: Rutas, Agenda, Activos, GPS en vivo',
    'Inventario, Finanzas y Contabilidad GL (auto-contabilidad)', 'RRHH / Nómina + Órdenes de venta y Albaranes',
    'Reportes 4 pilares + Gestión documental',
    'Equipo IA incluido: Contador, Vendedor, Cobros, Despachador, CFO Virtual + Sophia',
    'Soporte por email + chat'],
  features_en = array[
    'Everything in Starter, plus:', 'Operations: Routes, Scheduling, Assets, live GPS',
    'Inventory, Finance and GL accounting (auto-accounting)', 'HR / Payroll + Sales Orders and Delivery notes',
    '4-pillar reports + Document management',
    'AI team included: Accountant, Sales, Collections, Dispatcher, Virtual CFO + Sophia',
    'Email + chat support']
where plan_base = 'plan_pro';

update public.marketing_pricing_tiers set
  name_es = 'Enterprise', name_en = 'Enterprise', price = 469, display_order = 3, is_recommended = false, is_active = true,
  tagline_es = 'Máximo poder: equipo ejecutivo IA y autonomía total.',
  tagline_en = 'Maximum power: executive AI team and full autonomy.',
  features_es = array[
    'Todo de Pro, y además:',
    'Equipo IA ejecutivo (12 agentes): +Contralor GAAP, HR Manager, Crédito, Procurement, Benchmark, Oficial de Rentas',
    'Autonomía total (los agentes ejecutan, no solo sugieren)', 'Búsqueda web en vivo (fiscal, legal, mercado)',
    'Gobernanza: RBAC avanzado, SSO, auditoría, SLA dedicado',
    'Cuotas 5× + onboarding personalizado + soporte dedicado'],
  features_en = array[
    'Everything in Pro, plus:',
    'Executive AI team (12 agents): +GAAP Controller, HR Manager, Credit, Procurement, Benchmark, Tax Officer',
    'Full autonomy (agents execute, not just suggest)', 'Live web search (tax, legal, market)',
    'Governance: advanced RBAC, SSO, audit, dedicated SLA',
    '5× quotas + personalized onboarding + dedicated support']
where plan_base = 'plan_enterprise';

commit;
