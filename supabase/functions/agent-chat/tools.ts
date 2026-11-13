// Tools (Anthropic tool-use) por agente. SOLO read-only: cada tool llama una RPC SELECT
// de NÚCLEO con el JWT del usuario (RLS → su tenant). Ningún tool escribe datos.
import type { createClient } from "https://esm.sh/@supabase/supabase-js@2";
type Sb = ReturnType<typeof createClient>;
type ToolResult = { data: unknown; error: { message: string } | null };

const CFO_TOOLS = [
  { name: "get_financial_snapshot", description: "Resumen financiero del mes (ingresos, gastos, balance). Úsalo para «¿cómo viene el mes?».",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_report_series", description: "Serie temporal de ingresos/gastos entre dos fechas (tendencias, forecast).",
    input_schema: { type: "object", properties: { from: { type: "string", description: "YYYY-MM-DD" }, to: { type: "string", description: "YYYY-MM-DD" } }, required: ["from", "to"] } },
  { name: "get_income_statement", description: "Estado de resultados (P&L) de un año; opcional por rango de meses.",
    input_schema: { type: "object", properties: { year: { type: "integer" }, month_from: { type: "integer" }, month_to: { type: "integer" } }, required: ["year"] } },
];

const OFICIAL_RENTAS_TOOLS = [
  { name: "get_tax_obligations", description: "Obligaciones fiscales estimadas del periodo (IVU, retenciones, etc.): etiqueta, base, tasa, monto estimado, frecuencia y notas. Cómputo determinista desde los datos reales. Úsalo para «¿qué le debo a Hacienda este mes?».",
    input_schema: { type: "object", properties: { from: { type: "string", description: "Inicio YYYY-MM-DD; omite para el mes actual." }, to: { type: "string", description: "Fin exclusivo YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_payroll_summary", description: "Resumen de nómina y retenciones del mes: bruto, neto, costo patronal, total retenido y desglose por empleado.",
    input_schema: { type: "object", properties: { month: { type: "string", description: "Primer día del mes YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_fiscal_incentives", description: "Catálogo CITABLE de incentivos, deducciones y créditos fiscales (PR/IRS): cada uno con su resumen, requisitos, fuente oficial y enlace. Úsalo para «¿cómo pago menos impuestos legalmente?» y SIEMPRE cita la fuente que trae.",
    input_schema: { type: "object", properties: { jurisdiction: { type: "string", description: "PR o US; omite para todas." } } } },
  { name: "get_expense_breakdown", description: "Gastos del negocio por categoría en el periodo (datos reales). Úsalo para auditar deducciones: detectar gastos deducibles no capturados o mal sustentados. «¿qué deducciones podría estar perdiendo?».",
    input_schema: { type: "object", properties: { from: { type: "string", description: "Inicio YYYY-MM-DD; omite para el mes actual." }, to: { type: "string", description: "Fin exclusivo YYYY-MM-DD; omite para el mes actual." } } } },
  { name: "get_payroll_deductions", description: "Cálculo determinista de deducciones/retenciones de un sueldo bruto dado (FICA, etc.), para empleado o contratista. «¿cuánto retengo de un sueldo de $X?».",
    input_schema: { type: "object", properties: { gross: { type: "number", description: "Sueldo bruto" }, worker_type: { type: "string", description: "employee o contractor (default employee)" } }, required: ["gross"] } },
];

const TOOLS: Record<string, unknown[]> = { cfo_virtual: CFO_TOOLS, oficial_rentas: OFICIAL_RENTAS_TOOLS };
export const toolsFor = (code: string): unknown[] | undefined => TOOLS[code];

export async function runTool(sb: Sb, name: string, input: Record<string, unknown>): Promise<ToolResult> {
  const call = async (fn: string, args: Record<string, unknown>): Promise<ToolResult> => {
    const r = await sb.rpc(fn, args);
    return { data: r.data, error: r.error ? { message: r.error.message } : null };
  };
  if (name === "get_financial_snapshot") return call("get_financial_snapshot", input.month ? { p_month: input.month } : {});
  if (name === "get_report_series") return call("get_report_series", { p_from: input.from, p_to: input.to });
  if (name === "get_income_statement")
    return call("get_income_statement", { p_year: input.year, p_month_from: input.month_from ?? 1, p_month_to: input.month_to ?? 12 });
  if (name === "get_tax_obligations")
    return call("get_tax_obligations", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}) });
  if (name === "get_payroll_summary") return call("get_payroll_summary", input.month ? { p_month: input.month } : {});
  if (name === "get_fiscal_incentives") return call("get_fiscal_incentives", input.jurisdiction ? { p_jurisdiction: input.jurisdiction } : {});
  if (name === "get_expense_breakdown")
    return call("get_expense_breakdown", { ...(input.from ? { p_from: input.from } : {}), ...(input.to ? { p_to: input.to } : {}) });
  if (name === "get_payroll_deductions")
    return call("get_payroll_deductions", { p_gross: input.gross, p_worker_type: input.worker_type ?? "employee" });
  return { data: null, error: { message: "unknown_tool" } };
}
