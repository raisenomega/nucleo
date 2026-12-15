// Servicios de configuración (pago único) de /planes. Bilingüe. Los PLANES BASE ya NO viven aquí:
// salen de la landing oficial (marketing_pricing_tiers) vía useMarketingPricing — fuente única.
export type Setup = { tag: string; labelEs: string; labelEn: string; price: string; sku: string };

export const SETUP: Setup[] = [
  { tag: "ONBOARDING", labelEs: "Setup inicial · configuración completa", labelEn: "Initial setup · full configuration", price: "3,500", sku: "setup_onboarding" },
  { tag: "OPCIONAL", labelEs: "App nativa white-label (iOS + Android)", labelEn: "White-label native app (iOS + Android)", price: "6,500", sku: "setup_app_native" },
];
