// FF-11b.3b · Clasificador DETERMINISTA cuenta GL → línea exacta del 480.2 (2025). Sin IA. Lo no mapeado
// cae en su "Otras" por sección (honesto: no se pierde ni se inventa). La estructura/etiquetas/flags viven
// en Gestión (official_form_lines); aquí SOLO el ruteo cuenta→línea.
export type Section = "revenue" | "cogs" | "opex" | "nonop";
export interface LineRef { parte: string; line_no: string }

const MAP: Record<string, LineRef> = {
  "4100": { parte: "I", line_no: "11" },   // ingreso de servicios
  "4200": { parte: "I", line_no: "1" },    // ventas de bienes / productos
  "5100": { parte: "V", line_no: "2" },    // compra de materiales (costo de ventas)
  "6100": { parte: "II", line_no: "3" },   // salarios
  "6110": { parte: "II", line_no: "29" },  // FICA / aportes patronales
  "6500": { parte: "II", line_no: "9" },   // primas de seguro
  "6600": { parte: "II", line_no: "37" },  // reparaciones y mantenimiento (AUP)
  "6800": { parte: "II", line_no: "36" },  // gastos de otros vehículos (AUP)
};
const FALLBACK: Record<Section, LineRef> = {
  revenue: { parte: "I", line_no: "11" },
  cogs: { parte: "V", line_no: "2" },
  opex: { parte: "II", line_no: "55" },    // Otras deducciones
  nonop: { parte: "II", line_no: "55" },
};

export function classify480_2(code: string, section: Section): LineRef {
  return MAP[code] ?? FALLBACK[section];
}
