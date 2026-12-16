import type { PricingTierRow, PricingConfig } from "@raisen-marketing/data/pricing.types";

// Fallback de la sección Precios. La landing lo usa hasta que la DB responde, o si no hay tiers activos.
// Así la landing nunca queda vacía si Supabase falla. Starter = v199 (modelo Starter oficial 2026-12-15);
// Pro = $349 · Enterprise = $469 (modelos oficiales 2026-12-16; Enterprise incluye 12 agentes, +$199 pack único = los 21).
// OJO: si cambian los precios en la DB, hay que cambiarlos AQUÍ también o el fallback muestra tarifas viejas.
export const PRICING_CONFIG_FALLBACK: PricingConfig = {
  id: "", eyebrowEs: "Precios", eyebrowEn: "Pricing",
  titleEs: "Planes que escalan contigo", titleEn: "Plans that scale with you",
  disclaimerEs: "Todos los planes incluyen setup de implementación por $3,500 USD (una sola vez). Incluye configuración de marca, migración de datos, entrenamiento y acompañamiento post-lanzamiento.",
  disclaimerEn: "All plans include a one-time $3,500 USD implementation setup. Includes brand configuration, data migration, training, and post-launch support.",
};

const base = { currency: "USD", billingPeriod: "month", ctaLabelEs: "Solicitar demo", ctaLabelEn: "Book a demo", ctaHref: "/demo", isActive: true };

export const PRICING_TIERS_FALLBACK: PricingTierRow[] = [
  { ...base, id: "f1", nameEs: "Starter", nameEn: "Starter", price: 199, taglineEs: "Vende y atiende clientes con tu marca.", taglineEn: "Sell and serve customers under your brand.",
    featuresEs: ["Ventas y CRM completo (Leads, Marketing, Cotizaciones, Facturación, Órdenes Web)", "Clientes + Portal de clientes", "Landing white-label", "Agente Web IA 24/7 (3.000 mensajes/mes incluidos)", "Soporte web (Centro de Ayuda, manual)", "Reportes: Ventas + Marketing (PDF)", "Usuarios ilimitados, Plantillas, Temas, 2FA"],
    featuresEn: ["Full Sales & CRM (Leads, Marketing, Quotes, Billing, Web Orders)", "Customers + Client Portal", "White-label landing", "24/7 AI Web Agent (3,000 messages/mo included)", "Web support (Help Center, manual)", "Reports: Sales + Marketing (PDF)", "Unlimited users, Templates, Themes, 2FA"], isRecommended: false, displayOrder: 1 },
  { ...base, id: "f2", nameEs: "Pro", nameEn: "Pro", price: 349, taglineEs: "La plataforma completa para crecer.", taglineEn: "The complete platform to grow.",
    featuresEs: ["Todo de Starter, y además:", "Operaciones: Rutas, Agenda, Activos, GPS en vivo", "Inventario, Finanzas y Contabilidad GL (auto-contabilidad)", "RRHH / Nómina + Órdenes de venta y Albaranes", "Reportes 4 pilares + Gestión documental + Campañas y Analytics", "Equipo IA incluido: Contador, Vendedor, Cobros, Despachador, CFO Virtual + Sophia", "Soporte por email + chat"],
    featuresEn: ["Everything in Starter, plus:", "Operations: Routes, Scheduling, Assets, live GPS", "Inventory, Finance and GL accounting (auto-accounting)", "HR / Payroll + Sales Orders and Delivery notes", "4-pillar reports + Document management + Campaigns and Analytics", "AI team included: Accountant, Sales, Collections, Dispatcher, Virtual CFO + Sophia", "Email + chat support"], isRecommended: true, displayOrder: 2 },
  { ...base, id: "f3", nameEs: "Enterprise", nameEn: "Enterprise", price: 469, taglineEs: "Máximo poder: equipo ejecutivo IA y autonomía total.", taglineEn: "Maximum power: executive AI team and full autonomy.",
    featuresEs: ["Todo de Pro, y además:", "Equipo IA ejecutivo (12 agentes): +Contralor GAAP, HR Manager, Crédito, Procurement, Benchmark, Oficial de Rentas", "Autonomía total (los agentes ejecutan, no solo sugieren)", "Búsqueda web en vivo (fiscal, legal, mercado)", "Equipo Forense incluido + Correo masivo", "Gobernanza: RBAC avanzado, SSO, auditoría, SLA dedicado", "Cuotas 5× + onboarding personalizado + soporte dedicado"],
    featuresEn: ["Everything in Pro, plus:", "Executive AI team (12 agents): +GAAP Controller, HR Manager, Credit, Procurement, Benchmark, Tax Officer", "Full autonomy (agents execute, not just suggest)", "Live web search (tax, legal, market)", "Forensic team included + Mass email", "Governance: advanced RBAC, SSO, audit, dedicated SLA", "5× quotas + personalized onboarding + dedicated support"], isRecommended: false, displayOrder: 3 },
];
