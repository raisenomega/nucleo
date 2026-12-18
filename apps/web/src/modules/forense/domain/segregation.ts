// FF-11d.2 · Documento #5: 14 funciones clave + 10 reglas de conflicto COSO (spec v1.1 A.2.5) como dato del
// documento, + detector de conflictos PURO. Una regla = un par de funciones que la misma persona no debe tener.
export type SegFunction = { code: string; es: string; en: string };
export type SegRule = { id: string; a: string; b: string; severity: "critical" | "minor"; es: string; en: string };
export type SegConflict = { personId: string; personName: string; rule: SegRule };

export const SEG_FUNCTIONS: SegFunction[] = [
  { code: "1", es: "Autorización de compras", en: "Purchase authorization" },
  { code: "2", es: "Recepción de bienes/servicios", en: "Receipt of goods/services" },
  { code: "3", es: "Registro contable de compras", en: "Purchase bookkeeping" },
  { code: "4", es: "Emisión de pagos", en: "Payment issuance" },
  { code: "5", es: "Reconciliación bancaria", en: "Bank reconciliation" },
  { code: "6", es: "Autorización de ventas / crédito", en: "Sales / credit authorization" },
  { code: "7", es: "Facturación", en: "Invoicing" },
  { code: "8", es: "Cobranza", en: "Collections" },
  { code: "9", es: "Registro contable de ventas", en: "Sales bookkeeping" },
  { code: "10", es: "Contratación de personal", en: "Staff hiring" },
  { code: "11", es: "Gestión de nómina (cálculo)", en: "Payroll management (computation)" },
  { code: "12", es: "Pago de nómina", en: "Payroll payment" },
  { code: "13", es: "Custodia de inventario", en: "Inventory custody" },
  { code: "14", es: "Toma de inventario físico", en: "Physical inventory count" },
];

export const SEG_RULES: SegRule[] = [
  { id: "R1", a: "1", b: "3", severity: "critical", es: "Quien autoriza compras no registra compras", en: "Purchase authorizer does not record purchases" },
  { id: "R2", a: "4", b: "3", severity: "critical", es: "Quien emite pagos no registra compras", en: "Payment issuer does not record purchases" },
  { id: "R3", a: "3", b: "5", severity: "critical", es: "Quien registra no reconcilia el banco", en: "Who records does not reconcile the bank" },
  { id: "R4", a: "13", b: "9", severity: "minor", es: "Quien custodia inventario no registra ventas", en: "Inventory custodian does not record sales" },
  { id: "R5", a: "1", b: "4", severity: "critical", es: "Quien autoriza compras no emite pagos", en: "Purchase authorizer does not issue payments" },
  { id: "R6", a: "10", b: "11", severity: "minor", es: "Quien contrata personal no gestiona la nómina", en: "Who hires staff does not manage payroll" },
  { id: "R7", a: "11", b: "12", severity: "critical", es: "Quien calcula la nómina no la paga", en: "Who computes payroll does not pay it" },
  { id: "R8", a: "7", b: "8", severity: "critical", es: "Quien factura no cobra", en: "Who invoices does not collect" },
  { id: "R9", a: "6", b: "8", severity: "minor", es: "Quien autoriza crédito no cobra / da baja a CxC", en: "Credit authorizer does not collect / write off AR" },
  { id: "R10", a: "13", b: "14", severity: "critical", es: "Quien custodia inventario no toma el inventario físico", en: "Inventory custodian does not take the physical count" },
];

// assignments: function_code -> { personId, personName }. Conflicto = la misma persona tiene ambas funciones
// de una regla. Devuelve un conflicto por (regla, persona).
export function detectConflicts(assign: Record<string, { personId: string; personName: string }>): SegConflict[] {
  const out: SegConflict[] = [];
  for (const rule of SEG_RULES) {
    const a = assign[rule.a], b = assign[rule.b];
    if (a && b && a.personId && a.personId === b.personId) out.push({ personId: a.personId, personName: a.personName, rule });
  }
  return out;
}
