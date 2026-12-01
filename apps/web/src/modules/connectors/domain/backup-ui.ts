// R3d · Presentación del respaldo de terceros: mapa honesto entidad (QuickBooks) → departamento de núcleo,
// renglón de cada documento y campos clave para el render. NO inserta nada (el dato real ya vive en su depto).

import { zohoLabel, zohoFields, zohoDesc } from "@connectors/domain/backup-ui-zoho";
import { googleLabel, googleFields, googleDesc, GOOGLE_DEPT } from "@connectors/domain/backup-ui-google";

export type QbRecord = { entity_type: string; external_id: string; payload: Record<string, unknown> };

export const ENTITY_DEPT: Record<string, { es: string; en: string; dept_es: string; dept_en: string }> = {
  Customer: { es: "Clientes", en: "Customers", dept_es: "CRM / Clientes", dept_en: "CRM / Customers" },
  Invoice: { es: "Facturas", en: "Invoices", dept_es: "Cuentas por cobrar", dept_en: "Accounts receivable" },
  Item: { es: "Ítems", en: "Items", dept_es: "Inventario", dept_en: "Inventory" },
  Vendor: { es: "Proveedores", en: "Vendors", dept_es: "Compras", dept_en: "Purchasing" },
  Bill: { es: "Ctas. por pagar", en: "Bills", dept_es: "Cuentas por pagar", dept_en: "Accounts payable" },
  Payment: { es: "Pagos", en: "Payments", dept_es: "Cobros", dept_en: "Collections" },
  Account: { es: "Cuentas", en: "Accounts", dept_es: "Plan de cuentas", dept_en: "Chart of accounts" },
  "crm.accounts": { es: "Cuentas", en: "Accounts", dept_es: "CRM / Clientes", dept_en: "CRM / Customers" },
  "crm.contacts": { es: "Contactos", en: "Contacts", dept_es: "CRM / Clientes", dept_en: "CRM / Customers" },
  "crm.leads": { es: "Leads", en: "Leads", dept_es: "CRM / Leads", dept_en: "CRM / Leads" },
  "crm.deals": { es: "Negocios", en: "Deals", dept_es: "Ventas / Oportunidades", dept_en: "Sales / Opportunities" },
  ...GOOGLE_DEPT,
};

const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const money = (v: unknown): string => (v == null || v === "" ? "" : `$${str(v)}`);

// Renglón que se ve en la fila de la lista de documentos.
export function recordLabel(e: string, p: Record<string, unknown>): string {
  if (e.startsWith("crm.")) return zohoLabel(e, p);
  if (e.startsWith("calendar.") || e.startsWith("people.") || e.startsWith("drive.") || e.startsWith("sheets.") || e.startsWith("gmail.")) return googleLabel(e, p);
  if (e === "Customer" || e === "Vendor") return str(p.DisplayName) || str(p.CompanyName) || str(p.Id);
  if (e === "Invoice" || e === "Bill") return `#${str(p.DocNumber) || str(p.Id)}`;
  if (e === "Item" || e === "Account") return str(p.Name) || str(p.Id);
  return `#${str(p.Id)}`;
}

// Campos clave (clave→valor) para el documento renderizado; el JSON crudo completo se muestra aparte.
export function recordFields(e: string, p: Record<string, unknown>, es: boolean): [string, string][] {
  if (e.startsWith("crm.")) return zohoFields(e, p, es);
  if (e.startsWith("calendar.") || e.startsWith("people.") || e.startsWith("drive.") || e.startsWith("sheets.") || e.startsWith("gmail.")) return googleFields(e, p, es);
  if (e === "Customer" || e === "Vendor") return [
    [es ? "Nombre" : "Name", str(p.DisplayName) || str(p.CompanyName)],
    [es ? "Correo" : "Email", str(obj(p.PrimaryEmailAddr).Address)],
    [es ? "Teléfono" : "Phone", str(obj(p.PrimaryPhone).FreeFormNumber)],
    [es ? "Saldo" : "Balance", money(p.Balance)],
  ];
  if (e === "Invoice" || e === "Bill") return [
    [es ? "Contraparte" : "Party", str(obj(p.CustomerRef).name) || str(obj(p.VendorRef).name)],
    [es ? "Fecha" : "Date", str(p.TxnDate)], [es ? "Vence" : "Due", str(p.DueDate)],
    [es ? "Total" : "Total", money(p.TotalAmt)], [es ? "Saldo" : "Balance", money(p.Balance)],
  ];
  if (e === "Item") return [[es ? "Nombre" : "Name", str(p.Name)], [es ? "Tipo" : "Type", str(p.Type)], [es ? "Precio" : "Price", money(p.UnitPrice)], [es ? "En mano" : "On hand", str(p.QtyOnHand)]];
  return [["Id", str(p.Id)]];
}

// Fecha del documento (orden secuencial, como un archivo): usa la metadata de QuickBooks o la fecha de transacción.
export function recordDate(p: Record<string, unknown>): string {
  const md = obj(p.MetaData);
  return str(md.LastUpdatedTime) || str(md.CreateTime) || str(p.TxnDate) || str(p.Modified_Time) || str(p.Created_Time) || str(p.updated) || str(obj(p.start).dateTime) || str(obj(p.start).date) || str(p.modifiedTime) || "";
}

// Descripción corta para la fila (resumen honesto del documento).
export function recordDescription(e: string, p: Record<string, unknown>, es: boolean): string {
  if (e.startsWith("crm.")) return zohoDesc(e, p);
  if (e.startsWith("calendar.") || e.startsWith("people.") || e.startsWith("drive.") || e.startsWith("sheets.") || e.startsWith("gmail.")) return googleDesc(e, p);
  if (e === "Customer" || e === "Vendor") return str(obj(p.PrimaryEmailAddr).Address) || str(p.CompanyName) || "";
  if (e === "Invoice") return `${es ? "Factura a" : "Invoice to"} ${str(obj(p.CustomerRef).name)} · ${money(p.TotalAmt)}`;
  if (e === "Bill") return `${es ? "Cta. por pagar" : "Bill"} ${str(obj(p.VendorRef).name)} · ${money(p.TotalAmt)}`;
  if (e === "Item") return `${str(p.Type)} · ${money(p.UnitPrice)}`.replace(/^ · /, "");
  if (e === "Payment") return money(p.TotalAmt);
  return `ID ${str(p.Id)}`;
}
