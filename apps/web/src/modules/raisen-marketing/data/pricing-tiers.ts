import type { PricingTierRow, PricingConfig } from "@raisen-marketing/data/pricing.types";

// Fallback de la sección Precios. La landing lo usa hasta que la DB responde, o si no hay tiers activos.
// Así la landing nunca queda vacía si Supabase falla. Starter = v199 (modelo Starter oficial 2026-12-15);
// Pro = $349 (modelo Pro oficial 2026-12-16); Enterprise sigue el seed de migr 214 (stale $649, pendiente).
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
  { ...base, id: "f3", nameEs: "Enterprise", nameEn: "Enterprise", price: 649, taglineEs: "Máximo poder y soporte dedicado", taglineEn: "Maximum power and dedicated support",
    featuresEs: ["Todo de Pro", "Módulo fiscal PR integrado", "Agentes IA base (asistente de negocio)", "Multi-departamento", "API access", "Soporte dedicado prioritario", "Onboarding personalizado"],
    featuresEn: ["Everything in Pro", "PR tax compliance module", "Base AI agents (business assistant)", "Multi-department", "API access", "Dedicated priority support", "Personalized onboarding"], isRecommended: false, displayOrder: 3 },
];
