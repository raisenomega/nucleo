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
  productivity: "Productividad", crm: "CRM", marketing: "Marketing", comms: "Comunicación",
};

// Marca por conector: `slug` = logo oficial de simple-icons (vía CDN); `logo` = URL directa cuando simple-icons
// no tiene la marca (p.ej. Plaid/Belvo → favicon real de su dominio). La card cae a un ícono si el logo falla.
export const BRAND: Record<string, { slug?: string; logo?: string }> = {
  stripe: { slug: "stripe" }, anthropic: { slug: "anthropic" }, quickbooks: { slug: "quickbooks" },
  zoho: { slug: "zoho" }, odoo: { slug: "odoo" }, xero: { slug: "xero" },
  shopify: { slug: "shopify" }, square: { slug: "square" }, google_workspace: { slug: "google" },
  corporate_email: { logo: "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2024%2024'%20fill='none'%20stroke='%23475569'%20stroke-width='2'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Crect%20x='2'%20y='4'%20width='20'%20height='16'%20rx='2'/%3E%3Cpath%20d='m2%207%2010%206%2010-6'/%3E%3C/svg%3E" },
  plaid: { logo: "https://www.google.com/s2/favicons?domain=plaid.com&sz=64" },
  belvo: { logo: "https://www.google.com/s2/favicons?domain=belvo.com&sz=64" },
  hubspot: { slug: "hubspot" }, zoho_crm: { slug: "zoho" }, mailchimp: { slug: "mailchimp" },
  brevo: { slug: "brevo" }, whatsapp: { slug: "whatsapp" }, mercadopago: { slug: "mercadopago" },
  woocommerce: { slug: "woocommerce" }, gusto: { slug: "gusto" }, adp: { slug: "adp" },
  pipedrive: { logo: "https://www.google.com/s2/favicons?domain=pipedrive.com&sz=64" },
  twilio: { logo: "https://www.google.com/s2/favicons?domain=twilio.com&sz=64" },
  mercadolibre: { logo: "https://www.google.com/s2/favicons?domain=mercadolibre.com&sz=64" },
  ath_movil: { logo: "https://www.google.com/s2/favicons?domain=athmovil.com&sz=64" },
};
