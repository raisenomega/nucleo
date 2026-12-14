import type { CedulaIVU, IvuLine } from "@forense/domain/fill-sc2915";
import type { IvuLabels } from "@forense/presentation/forense-ivu-labels";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function headerMd(c: CedulaIVU, L: IvuLabels): string {
  const h = c.header; if (!h) return "";
  const rows: [string, string][] = [
    [L.contribuyente, h.contribuyente], [L.ein, h.ein], [L.regComerciante, h.registro_comerciante], [L.direccion, h.direccion],
    [L.naturaleza, h.naturaleza], [L.entidad, h.tipo_entidad], [L.telefono, h.telefono], [L.periodo, h.periodo],
  ];
  return `## ${L.hdrTitle}\n\n| | |\n| --- | --- |\n${rows.map(([k, v]) => `| ${k} | ${v} |`).join("\n")}`;
}

function estimateMd(c: CedulaIVU, L: IvuLabels): string {
  const e = c.estimate; if (!e) return "";
  const parts = [`**${money(e.amount)}**`, e.due_date ? `${L.due}: ${e.due_date}` : "", e.method ? `${L.method}: ${e.method}` : ""].filter(Boolean);
  return `## ${L.estimate}\n\n- ${parts.join(" · ")}${e.citation ? `\n- _${e.citation}_` : ""}`;
}

// Markdown de la cédula mensual del IVU (SC 2915): encabezado de identidad + líneas del formulario (nº oficial,
// etiqueta, monto, cuentas del GL) + cómputo estatal/municipal + estimación del Equipo Forense + nota + disclaimer.
export function forenseIvuMd(c: CedulaIVU, title: string, L: IvuLabels): string {
  const head = `# ${title}\n\n**${c.form_code} · ${c.revision} · ${c.header?.periodo ?? c.period_month}**`;
  const rows = (ls: IvuLine[]) => ls.map((l) => `| ${l.line_no} | ${l.label} | ${money(l.amount)} | ${l.accounts.join("; ")} |`).join("\n");
  const table = `## ${L.section} · SC 2915\n\n| # | ${L.line} | ${L.amount} | ${L.accounts} |\n| --- | --- | --- | --- |\n${rows(c.lines)}`;
  const t = c.totals;
  const totals = `## ${L.total}\n\n- ${money(t.ventas_totales)} ${L.ventasTotales} · ${money(t.contrib_estatal)} ${L.estatal} · ${money(t.contrib_municipal)} ${L.municipal} · **${money(t.contrib_total)} ${L.total}**`;
  return [head, headerMd(c, L), table, totals, estimateMd(c, L), `_${c.basis}_`, `_${c.note}_`, `---\n\n${c.disclaimer}`].filter(Boolean).join("\n\n");
}
