// FF-11c.2 · Clasificador DETERMINISTA cuenta GL → línea del SC 2915 (IVU). Sin IA. El IVU es un impuesto SOBRE
// VENTAS → solo las cuentas de ingreso entran a la planilla (costo/gastos NO son base del IVU). Por defecto las
// ventas van a 10.5% atribuible a localidad; el desglose fino (6% alimentos / 4% B2B / exentas) lo confirma el CPA.
// La estructura/etiquetas viven en Gestión (official_form_lines); aquí SOLO el ruteo cuenta→línea.
const MAP: Record<string, string> = {
  "4100": "2(a)(iii)", // ingreso de servicios → servicios tributables 10.5%
  "4200": "2(a)(i)",   // venta de bienes/productos → propiedad mueble tangible 10.5%
};

export function classifySC2915(code: string, name: string): string {
  if (MAP[code]) return MAP[code];
  const n = (name ?? "").toLowerCase();
  if (/(producto|mercanc|bien|material|inventario|tangible)/.test(n)) return "2(a)(i)";
  if (/(digital|software|suscripci)/.test(n)) return "2(a)(ii)";
  return "2(a)(iii)"; // por defecto: servicios tributables 10.5% (flag: confirmar tasa/exención con el CPA)
}
