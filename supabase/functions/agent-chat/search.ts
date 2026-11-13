// Web search (herramienta server-side de Anthropic). OPT-IN por mensaje (chip "Websearch" del usuario)
// y solo para agentes de investigación (fiscal/legal/geopolítica/benchmark) que citan fuentes externas.
// Anthropic ejecuta la búsqueda y adjunta citas; el persona exige citar la fuente.
const WEB_SEARCH_AGENTS = new Set(["oficial_rentas", "legal_pr", "geopolitica", "benchmark", "aduanas_pr", "ma_valuation"]);

export const canWebSearch = (code: string): boolean => WEB_SEARCH_AGENTS.has(code);

export const webSearchTool = (code: string, enabled: boolean | undefined): unknown | null =>
  enabled && WEB_SEARCH_AGENTS.has(code)
    ? { type: "web_search_20250305", name: "web_search", max_uses: 5 }
    : null;
