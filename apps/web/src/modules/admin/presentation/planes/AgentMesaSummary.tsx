import { MESA_LABEL, MESA_LABEL_EN, type AgentMesa } from "@cognition/domain/agent-catalog.types";
import { useI18n } from "@shared/i18n";
import type { AgentPerf } from "@admin/application/useMyAgentPerformance.hook";

// Desglose por mesa (colectivo): suma interacciones/aciertos/tokens de los agentes de cada mesa. Datos
// reales; identidad por etiqueta de mesa. Degrada a null si no hay datos.
export function AgentMesaSummary({ agents, mesaOf }: { agents: AgentPerf[]; mesaOf: (c: string) => AgentMesa | null }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const acc = new Map<AgentMesa, { calls: number; ok: number; tokens: number }>();
  for (const a of agents) {
    const m = mesaOf(a.agent);
    if (!m) continue;
    const cur = acc.get(m) ?? { calls: 0, ok: 0, tokens: 0 };
    acc.set(m, { calls: cur.calls + a.calls, ok: cur.ok + a.ok, tokens: cur.tokens + a.tokens });
  }
  const rows = [...acc.entries()].sort((x, y) => y[1].calls - x[1].calls);
  if (rows.length === 0) return null;
  const label = (m: AgentMesa) => (en ? MESA_LABEL_EN : MESA_LABEL)[m];
  const nf = (n: number) => n.toLocaleString(en ? "en-US" : "es-PR");
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500">{en ? "By table (collective)" : "Por mesa (colectivo)"}</p>
      <ul className="divide-y rounded-xl ring-1 ring-neutral-200">
        {rows.map(([m, v]) => (
          <li key={m} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <span className="font-bold text-neutral-900">{label(m)}</span>
            <span className="text-neutral-500">{nf(v.calls)} {en ? "interactions" : "interacciones"} · {nf(v.ok)} {en ? "hits" : "aciertos"} · {nf(v.tokens)} tok</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
