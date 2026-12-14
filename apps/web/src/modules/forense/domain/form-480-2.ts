// FF-11b · Mapa de líneas del 480.2 (Planilla de Contribución sobre Ingresos de Corporaciones, PR).
// Legal-first: estructura por las PARTES reales de la planilla; cada línea lleva su cita (hedge
// "verificar con CPA" como el motor). La TASA de contribución NO se fija aquí: está "en flujo" en el
// Código 2011 según enmendado → la aplica el CPA. Entrega = cédula de traspaso honesta (BORRADOR),
// NO un facsímil con números de encasillado. Fuente: Hacienda PR, Instrucciones Planilla Corporaciones.

export type LineKind = "revenue" | "cogs" | "gross" | "opex" | "nonop" | "net" | "tax";

export interface Line480 {
  id: string;
  label: string;
  kind: LineKind;
  citation: string | null;
}

export const FORM_480_2_LINES: Line480[] = [
  { id: "ingreso_bruto", label: "Ingreso bruto de ventas y servicios", kind: "revenue",
    citation: "Código de Rentas Internas de PR 2011, ingreso bruto (verificar sección con CPA)" },
  { id: "costo_ventas", label: "Menos: Costo de ventas", kind: "cogs",
    citation: "Código de Rentas Internas de PR 2011, costo de lo vendido (verificar sección con CPA)" },
  { id: "ganancia_bruta", label: "Ganancia bruta", kind: "gross", citation: null },
  { id: "deducciones", label: "Menos: Deducciones (gastos ordinarios y necesarios)", kind: "opex",
    citation: "Código de Rentas Internas de PR 2011 / IRC §162(a) ref. federal (verificar con CPA)" },
  { id: "otras_deducciones", label: "Menos: Otras deducciones y pérdidas", kind: "nonop",
    citation: "Código de Rentas Internas de PR 2011, pérdidas deducibles (verificar con CPA)" },
  { id: "ingreso_neto", label: "Ingreso neto sujeto a contribución", kind: "net", citation: null },
  { id: "contribucion", label: "Contribución sobre ingresos", kind: "tax",
    citation: "Código de Rentas Internas de PR 2011, contribución normal + sobretax — tasas en flujo" },
];
