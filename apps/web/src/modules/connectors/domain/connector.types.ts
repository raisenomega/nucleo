// Connector Hub — tipos del dominio. Un conector = una integración externa (Stripe, Anthropic, QuickBooks…).
export type ConnectorStatus = "built" | "beta" | "soon";

export type Connector = {
  key: string;
  name: string;
  category: string; // payments | ai | accounting | einvoice | banking | ...
  status: ConnectorStatus;
  icon: string | null;
  active: boolean; // entitlement del tenant (SKU)
  connected?: boolean; // estado REAL del OAuth (connector_oauth.status = 'connected'); si falta, usar active
  needs_reauth?: boolean; // el token murió (invalid_grant); el panel ofrece Reconectar en vez de mentir "conectado"
};

// Etiqueta legible de categoría (bilingüe se resuelve en la vista).
export const CATEGORY_ES: Record<string, string> = {
  payments: "Pagos", ai: "Agentes IA", accounting: "Contabilidad",
  einvoice: "Factura electrónica", banking: "Banca", payroll: "Nómina", commerce: "Comercio",
  productivity: "Productividad",
};

// Marca por conector: `slug` = logo oficial de simple-icons (vía CDN); `logo` = URL directa cuando simple-icons
// no tiene la marca (p.ej. Plaid/Belvo → favicon real de su dominio). La card cae a un ícono si el logo falla.
export const BRAND: Record<string, { slug?: string; logo?: string }> = {
  stripe: { slug: "stripe" }, anthropic: { slug: "anthropic" }, quickbooks: { slug: "quickbooks" },
  zoho: { slug: "zoho" }, odoo: { slug: "odoo" }, xero: { slug: "xero" },
  shopify: { slug: "shopify" }, square: { slug: "square" }, google_workspace: { slug: "google" },
  plaid: { logo: "https://www.google.com/s2/favicons?domain=plaid.com&sz=64" },
  belvo: { logo: "https://www.google.com/s2/favicons?domain=belvo.com&sz=64" },
};
