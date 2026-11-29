// Web search (herramienta server-side de Anthropic). OPT-IN por mensaje (chip "Websearch" del usuario)
// y solo para agentes que CITAN AUTORIDAD/MERCADO EXTERNO con fuente: fiscal, legal, aduanas, geopolítica,
// benchmark, M&A, seguridad (estándares OSHA/PROSHA) y compras (precio de mercado/proveedor alterno).
// Los agentes de dato INTERNO (contabilidad, caja, cartera, ventas, ops, RRHH) NO lo llevan: evitar ruido.
// Anthropic ejecuta la búsqueda y adjunta citas; el persona exige citar la fuente.
const WEB_SEARCH_AGENTS = new Set(["oficial_rentas", "legal_pr", "geopolitica", "benchmark", "aduanas_pr", "ma_valuation", "safety", "procurement"]);

export const canWebSearch = (code: string): boolean => WEB_SEARCH_AGENTS.has(code);

export const webSearchTool = (code: string, enabled: boolean | undefined): unknown | null =>
  enabled && WEB_SEARCH_AGENTS.has(code)
    ? { type: "web_search_20250305", name: "web_search", max_uses: 5 }
    : null;
