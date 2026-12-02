import { invoiceDocSource } from "./invoice-doc-source";
import { quoteDocSource } from "./quote-doc-source";
import { orderDocSource } from "./order-doc-source";
import { receiptDocSource } from "./receipt-doc-source";
import type { NucleoDocSource } from "./nucleo-doc.types";

// Registro de fuentes adjuntables "Documentos del negocio". Factura · Cotización · Orden · Recibo
// (corazón del negocio); Nómina/Certificado/Informe se suman una por PR.
export const nucleoDocSources: readonly [NucleoDocSource, ...NucleoDocSource[]] = [invoiceDocSource, quoteDocSource, orderDocSource, receiptDocSource];
