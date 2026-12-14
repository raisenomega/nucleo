import type { Cedula480 } from "@forense/domain/fill-480-2";

const money = (n: number | null) =>
  n == null ? "—" : n.toLocaleString("en-US", { style: "currency", currency: "USD" });

// Markdown de la cédula 480.2: tabla de líneas (parte de la planilla · monto real · base legal) + anejo de
// deducciones + base/procedencia + disclaimer. Lo consumen AgentReportRender (pantalla) y AgentReportJuntaPdf.
export function forenseCedulaMd(
  c: Cedula480, title: string,
  L: { line: string; amount: string; cite: string; schedule: string; account: string },
): string {
  const head = `# ${title}\n\n**Año fiscal:** ${c.fiscal_year}`;
  const lineRows = c.lines
    .map((l) => `| ${l.label} | ${money(l.amount)} | ${l.citation ?? l.note ?? ""} |`)
    .join("\n");
  const linesTbl = `| ${L.line} | ${L.amount} | ${L.cite} |\n| --- | --- | --- |\n${lineRows}`;
  const schedRows = c.deduction_schedule
    .map((r) => `| ${r.code} ${r.name} | ${money(r.amount)} | ${r.citation ?? ""} |`)
    .join("\n");
  const sched = c.deduction_schedule.length
    ? `## ${L.schedule}\n\n| ${L.account} | ${L.amount} | ${L.cite} |\n| --- | --- | --- |\n${schedRows}`
    : "";
  return [head, linesTbl, sched, `_${c.basis}_`, `---\n\n${c.disclaimer}`].filter(Boolean).join("\n\n");
}
