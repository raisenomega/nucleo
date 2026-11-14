// Instrucción de formato para los agentes de análisis. El modelo DEBE sacar los números de sus
// herramientas (reales); si no tiene datos suficientes, omite el bloque y lo dice.
const ARTIFACT_AGENTS = new Set(["cfo_virtual", "contralor", "benchmark", "ma_valuation", "coo_virtual", "contador"]);

export const canArtifact = (code: string): boolean => ARTIFACT_AGENTS.has(code);

const S: Record<string, string> = {
  chart: '```chart {"type":"bar|line|area|pie","title":"...","xKey":"<ejeX>","series":[{"key":"<campo>","label":"<rótulo>"}],"data":[{"<ejeX>":"Ago","<campo>":14865}]}',
  chart3d: '```chart3d {"type":"bar","title":"...","xKey":"<ejeX>","series":[{"key":"<campo>","label":"<rótulo>"}],"data":[{"<ejeX>":"Ago","<campo>":14865}]} (barras 3D)',
  metrics: '```metrics {"title":"...","metrics":[{"label":"Ingresos Oct","value":"$15,607","delta":"+16%","spark":[13404,14865,13051,15607]}]}',
  table: '```table {"title":"...","cols":["Mes","Ingresos"],"rows":[["Ago",14865]]}',
  gauge: '```gauge {"title":"...","value":63.4,"max":100,"label":"Margen bruto","unit":"%"}',
  treemap: '```treemap {"title":"...","data":[{"name":"Nómina","value":7540},{"name":"Marketing","value":3913}]}',
  funnel: '```funnel {"title":"...","stages":[{"name":"Leads","value":170},{"name":"Cotizados","value":60},{"name":"Cerrados","value":24}]}',
  heatmap: '```heatmap {"title":"...","days":[{"date":"2026-10-01","value":3},{"date":"2026-10-02","value":5}]}',
  timeline: '```timeline {"title":"...","events":[{"date":"2026-10-20","label":"Vence IVU","detail":"..."}]}',
  map: '```map {"title":"...","points":[{"lat":18.2,"lng":-66.5,"label":"Ruta A","value":3}]}',
  report: '```report {"title":"...","subtitle":"...","sections":[{"heading":"...","body":"texto","table":{"cols":["Mes","Ingresos"],"rows":[["Ago",14865]]},"chart":{<igual que chart>}}]}',
};

export function artifactInstruction(code: string, mode: string | undefined): string {
  if (!mode || mode === "text" || !ARTIFACT_AGENTS.has(code)) return "";
  const schema = S[mode] ?? S.chart;
  return `\n\n# FORMATO SOLICITADO\nAcompaña tu respuesta en prosa (breve) con un artifact: un bloque ${schema}.\nUsa SOLO cifras reales de tus herramientas; el bloque va al final. Si no hay datos reales suficientes, dilo y omite el bloque.`;
}
