// Datos de la página de Planes — reproducción fiel de "Pricing & Plans 2026" · pág. 01 PLANES BASE.
// Pricing propio de la plataforma (NO marca de cliente). Sin literales hex: el color va por clases Tailwind.
export type Plan = { name: string; tagline: string; price: string; sku: string; recommended?: boolean; features: string[] };

export const PLANS: Plan[] = [
  { name: "Starter", tagline: "Para empezar a digitalizar tu operación.", price: "249", sku: "plan_starter",
    features: ["Usuarios ilimitados", "Facturación + cotizaciones", "Rutas y operaciones de campo", "Landing white-label", "Portal del cliente", "Soporte estándar"] },
  { name: "Pro", tagline: "El favorito de negocios de servicio.", price: "449", sku: "plan_pro", recommended: true,
    features: ["Todo lo del Starter", "Fiscal PR básico (SURI prep)", "GPS y geofencing nativo", "Reportes avanzados", "Evaluaciones y capacitación", "Soporte prioritario"] },
  { name: "Enterprise", tagline: "Máximo poder y soporte dedicado.", price: "649", sku: "plan_enterprise",
    features: ["Todo lo del Pro", "SLA 99.9%", "Onboarding custom", "Soporte dedicado", "Multi-moneda y multi-país", "Reportes custom"] },
];

export const SETUP: { tag: string; label: string; price: string; sku: string }[] = [
  { tag: "ONBOARDING", label: "Setup inicial · configuración completa", price: "3,500", sku: "setup_onboarding" },
  { tag: "OPCIONAL", label: "App nativa white-label (iOS + Android)", price: "6,500", sku: "setup_app_native" },
];
