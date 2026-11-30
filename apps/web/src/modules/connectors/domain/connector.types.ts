// Connector Hub — tipos del dominio. Un conector = una integración externa (Stripe, Anthropic, QuickBooks…).
export type ConnectorStatus = "built" | "beta" | "soon";

export type Connector = {
  key: string;
  name: string;
  category: string; // payments | ai | accounting | einvoice | banking | ...
  status: ConnectorStatus;
  icon: string | null;
  active: boolean; // entitlement del tenant
};

// Etiqueta legible de categoría (bilingüe se resuelve en la vista).
export const CATEGORY_ES: Record<string, string> = {
  payments: "Pagos", ai: "Agentes IA", accounting: "Contabilidad",
  einvoice: "Factura electrónica", banking: "Banca", payroll: "Nómina", commerce: "Comercio",
};
