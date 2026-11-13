// Instrucción de formato para los agentes de análisis (gráficas/reportes). El modelo DEBE sacar los
// números de sus herramientas (reales); si no tiene datos suficientes, omite el bloque y lo dice.
const ARTIFACT_AGENTS = new Set(["cfo_virtual", "contralor", "benchmark", "ma_valuation", "coo_virtual"]);

const CHART = '```chart con JSON {"type":"bar|line|area|pie","title":"...","xKey":"<clave eje X>","series":[{"key":"<campo>","label":"<rótulo>"}],"data":[{"<xKey>":"Ago","<campo>":14865}]}';
const REPORT = '```report con JSON {"title":"...","subtitle":"...","sections":[{"heading":"...","body":"texto","table":{"cols":["Mes","Ingresos"],"rows":[["Ago",14865]]},"chart":{<igual que chart>}}]}';

export function artifactInstruction(code: string, mode: string | undefined): string {
  if (!mode || mode === "text" || !ARTIFACT_AGENTS.has(code)) return "";
  const schema = mode === "report" ? REPORT : CHART;
  return `\n\n# FORMATO SOLICITADO\nAcompaña tu respuesta en prosa (breve) con un artifact: un bloque ${schema}.\nUsa SOLO cifras reales obtenidas con tus herramientas; el bloque va al final. Si no tienes datos reales suficientes, dilo y omite el bloque.`;
}
