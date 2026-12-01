// Presentación del respaldo de Zoho CRM (cuentas/contactos/leads/negocios): mapeo honesto de campos para el render.
// Lo usa backup-ui.ts delegando cuando entity_type empieza con "crm." (separado para no inflar el archivo QB).
type P = Record<string, unknown>;
const s = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const o = (v: unknown): P => (v && typeof v === "object" ? (v as P) : {});

export function zohoLabel(e: string, p: P): string {
  if (e === "crm.accounts") return s(p.Account_Name) || s(p.id);
  if (e === "crm.deals") return s(p.Deal_Name) || s(p.id);
  return s(p.Full_Name) || s(p.id); // contacts / leads
}

export function zohoDesc(e: string, p: P): string {
  if (e === "crm.accounts") return s(p.Industry) || s(p.Website) || "";
  if (e === "crm.deals") return `$${s(p.Amount)} · ${s(p.Stage)}`.replace(/^\$ · $/, "");
  return s(p.Email) || s(o(p.Account_Name).name) || s(p.Company) || ""; // contacts / leads
}

export function zohoFields(e: string, p: P, es: boolean): [string, string][] {
  if (e === "crm.accounts") return [[es ? "Empresa" : "Company", s(p.Account_Name)], [es ? "Teléfono" : "Phone", s(p.Phone)],
    [es ? "Sitio web" : "Website", s(p.Website)], [es ? "Industria" : "Industry", s(p.Industry)], [es ? "Ciudad" : "City", s(p.Billing_City)]];
  if (e === "crm.deals") return [[es ? "Negocio" : "Deal", s(p.Deal_Name)], [es ? "Monto" : "Amount", s(p.Amount) ? `$${s(p.Amount)}` : ""],
    [es ? "Etapa" : "Stage", s(p.Stage)], [es ? "Cierre" : "Closing", s(p.Closing_Date)]];
  if (e === "crm.leads") return [[es ? "Nombre" : "Name", s(p.Full_Name)], [es ? "Correo" : "Email", s(p.Email)],
    [es ? "Teléfono" : "Phone", s(p.Phone)], [es ? "Empresa" : "Company", s(p.Company)], [es ? "Estado" : "Status", s(p.Lead_Status)]];
  return [[es ? "Nombre" : "Name", s(p.Full_Name)], [es ? "Correo" : "Email", s(p.Email)], // contacts
    [es ? "Teléfono" : "Phone", s(p.Phone) || s(p.Mobile)], [es ? "Empresa" : "Company", s(o(p.Account_Name).name)], [es ? "Ciudad" : "City", s(p.Mailing_City)]];
}
