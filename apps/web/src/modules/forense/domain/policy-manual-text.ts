import type { PmLine } from "@forense/domain/policy-manual";

// FF-11f.2 · Texto canónico de las secciones fijas del Manual de Políticas (bilingüe). No dependen de ajustes
// del tenant; declaran la política estándar. El de nómina/ingresos/inventario se deriva en policy-manual.ts.
export const PM_DEPRECIATION: PmLine = {
  es: "Los activos fijos se deprecian en libros por el método de línea recta sobre su vida útil estimada; para fines contributivos se aplica MACRS u otro método permitido. Las bajas y revalorizaciones se documentan.",
  en: "Fixed assets are depreciated in the books using the straight-line method over their estimated useful life; for tax purposes MACRS or another permitted method applies. Disposals and revaluations are documented.",
};
export const PM_ARAP: PmLine = {
  es: "Las cuentas por cobrar se registran al emitir la factura con términos netos estándar; se clasifican en buckets de antigüedad (corriente, 1-30, 31-60, 61-90, 90+). Las cuentas por pagar se reconocen al recibir la factura del proveedor y se pagan dentro de sus términos.",
  en: "Accounts receivable are recorded when the invoice is issued under standard net terms; they are classified into aging buckets (current, 1-30, 31-60, 61-90, 90+). Accounts payable are recognized when the vendor bill is received and paid within terms.",
};
export const PM_CASH: PmLine = {
  es: "Los depósitos se hacen íntegros y oportunos. Cada cuenta bancaria tiene firmantes autorizados y se concilia mensualmente por alguien independiente de quien registra. Los pagos sobre el umbral definido requieren autorización dual (ver Política de Control Interno).",
  en: "Deposits are made intact and timely. Each bank account has authorized signers and is reconciled monthly by someone independent of who records. Payments above the defined threshold require dual authorization (see Internal Control Policy).",
};
export const PM_CHANGES: PmLine = {
  es: "Este manual se revisa al menos una vez al año. Todo cambio se documenta con fecha, responsable y motivo. La gerencia aprueba las revisiones antes de su adopción.",
  en: "This manual is reviewed at least annually. Every change is documented with date, owner and reason. Management approves the revisions before adoption.",
};
