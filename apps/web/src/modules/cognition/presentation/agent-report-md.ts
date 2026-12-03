import type { ChartSpec } from "@cognition/domain/agent-artifacts";

// Parte el markdown consolidado del Informe de Junta en bloques para el PDF (sin DOM): encabezados,
// párrafos, viñetas, tablas GFM y los bloques ```chart (JSON de datos reales). Puro.
export type MdBlock =
  | { t: "h"; level: number; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; cols: string[]; rows: string[][] }
  | { t: "chart"; spec: ChartSpec }
  | { t: "hr" };

// eslint-disable-next-line no-misleading-character-class -- intencional: tira emoji+VS16 para el PDF
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/gu;
const clean = (s: string) => s.replace(/\*\*(.*?)\*\*/g, "$1").replace(/`/g, "").replace(EMOJI, "").trim();
const cells = (line: string) => line.split("|").slice(1, -1).map(clean);
const isDivider = (line: string) => line.includes("-") && /^\s*\|?[\s:|-]+\|?\s*$/.test(line);

export function parseReportMd(md: string): MdBlock[] {
  const out: MdBlock[] = [];
  md.split(/```chart\s*([\s\S]*?)```/).forEach((part, p) => {
    if (p % 2 === 1) {
      try {
        const spec = JSON.parse(part.trim()) as ChartSpec;
        // Solo gráficas BIEN FORMADAS (series+data arreglos no vacíos): una malformada haría throw en
        // @react-pdf y abortaría TODO el PDF. Si no cumple, se descarta en silencio.
        if (typeof spec?.type === "string" && Array.isArray(spec.series) && spec.series.length > 0 && Array.isArray(spec.data) && spec.data.length > 0) out.push({ t: "chart", spec });
      } catch { /* ignora bloque inválido */ }
      return;
    }
    const lines = part.split("\n");
    let ul: string[] | null = null;
    const flush = () => { if (ul) { out.push({ t: "ul", items: ul }); ul = null; } };
    const at = (i: number) => (lines[i] ?? "").trim();
    for (let k = 0; k < lines.length; k++) {
      const line = at(k);
      if (line === "") { flush(); continue; }
      if (line === "---") { flush(); out.push({ t: "hr" }); continue; }
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) { flush(); out.push({ t: "h", level: (h[1] ?? "#").length, text: clean(h[2] ?? "") }); continue; }
      if (/^[-*]\s+/.test(line)) { (ul ??= []).push(clean(line.replace(/^[-*]\s+/, ""))); continue; }
      if (line.startsWith("|") && k + 1 < lines.length && isDivider(at(k + 1))) {
        flush();
        const colz = cells(line); const rows: string[][] = [];
        for (k += 2; k < lines.length && at(k).startsWith("|"); k++) rows.push(cells(at(k)));
        k--; out.push({ t: "table", cols: colz, rows });
        continue;
      }
      flush(); out.push({ t: "p", text: clean(line) });
    }
    flush();
  });
  return out;
}
