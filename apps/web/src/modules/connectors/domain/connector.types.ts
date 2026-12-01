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
};

// Marca por conector: slug de simple-icons (logo oficial vía CDN) + color. La card cae a un ícono si el logo falla.
export const BRAND: Record<string, { slug: string }> = {
  stripe: { slug: "stripe" }, anthropic: { slug: "anthropic" }, quickbooks: { slug: "quickbooks" },
  zoho: { slug: "zoho" }, odoo: { slug: "odoo" }, xero: { slug: "xero" },
};
