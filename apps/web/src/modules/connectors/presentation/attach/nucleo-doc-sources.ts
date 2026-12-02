import { invoiceDocSource } from "./invoice-doc-source";
import { quoteDocSource } from "./quote-doc-source";
import type { NucleoDocSource } from "./nucleo-doc.types";

// Registro de fuentes adjuntables "Documento de Núcleo". Arranca con Factura y Cotización
// (corazón del negocio); Orden/Recibo/Nómina/Certificado/Informe se suman una por PR.
export const nucleoDocSources: readonly [NucleoDocSource, ...NucleoDocSource[]] = [invoiceDocSource, quoteDocSource];
