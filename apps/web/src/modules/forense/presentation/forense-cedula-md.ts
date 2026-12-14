import type { Cedula480, CedulaLine } from "@forense/domain/fill-480-2";
import type { CedulaLabels } from "@forense/presentation/forense-cedula-labels";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const PARTES: Record<string, string> = {
  I: "Parte I — Ingreso bruto", II: "Parte II — Deducciones", III: "Parte III — Ingreso neto sujeto",
  IV: "Parte IV — Contribución", V: "Parte V — Costo de ventas", VI: "Parte VI — Otros costos directos",
};

function basis(l: CedulaLine, aup: string, inf: string): string {
  const f = [l.requires_aup ? aup : "", l.requires_informativa ? inf : ""].filter(Boolean).join(" · ");
  return [l.citation ?? "", f].filter(Boolean).join(" · ");
}

function headerMd(c: Cedula480, L: CedulaLabels): string {
  const h = c.header; if (!h) return "";
  const rows: [string, string][] = [
    [L.contribuyente, h.contribuyente], [L.ein, h.ein], [L.direccion, h.direccion],
    [L.regEstado, h.registro_estado], [L.regComerciante, h.registro_comerciante], [L.naturaleza, h.naturaleza],
    [L.entidad, h.tipo_entidad], [L.telefono, h.telefono], [L.incorporacion, h.lugar_incorporacion], [L.periodo, h.periodo],
  ];
  return `## ${L.hdrTitle}\n\n| | |\n| --- | --- |\n${rows.map(([k, v]) => `| ${k} | ${v} |`).join("\n")}`;
}

// Markdown de la cédula DETALLADA del 480.2: encabezado de identidad + partes (cada línea con nº oficial,
// etiqueta, monto real, cuentas del GL y base legal + flags AUP/informativa) + totales + nota de tasa + disclaimer.
export function forenseCedulaMd(c: Cedula480, title: string, L: CedulaLabels): string {
  const head = `# ${title}\n\n**${c.form_code} · ${c.revision} · ${c.header?.periodo ?? c.fiscal_year}**`;
  const partes = [...new Set(c.lines.map((l) => l.parte))];
  const blocks = partes.map((p) => {
    const rows = c.lines.filter((l) => l.parte === p).map((l) =>
      `| ${l.line_no} | ${l.label} | ${money(l.amount)} | ${l.accounts.join("; ")} | ${basis(l, L.aup, L.inf)} |`).join("\n");
    return `## ${PARTES[p] ?? p}\n\n| # | ${L.line} | ${L.amount} | ${L.accounts} | ${L.cite} |\n| --- | --- | --- | --- | --- |\n${rows}`;
  });
  const t = c.totals;
  const totals = `## ${L.totals}\n\n- ${money(t.ingresos)} ingresos · ${money(t.costo_ventas)} costo de ventas · ${money(t.deducciones)} deducciones · **${money(t.ingreso_neto)} ingreso neto sujeto**`;
  return [head, headerMd(c, L), ...blocks, totals, `_${c.basis}_`, `_${c.tax_note}_`, `---\n\n${c.disclaimer}`].filter(Boolean).join("\n\n");
}
