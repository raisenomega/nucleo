import { LineChart, Line, YAxis, ResponsiveContainer } from "recharts";
import { useI18n } from "@shared/i18n";
import { useChartColors } from "@shared/hooks/useChartColors";
import type { AgentDailyPoint } from "@admin/application/useMyAgentDaily.hook";

// Crecimiento por agente en small multiples: una mini-línea por agente (hue núcleo único cada una → sin
// necesidad de paleta categórica). Top 6 por total de interacciones en 30 días. Datos de get_my_agent_daily.
export function AgentGrowthLines({ daily, nameOf }: { daily: AgentDailyPoint[]; nameOf: (c: string) => string }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const col = useChartColors();
  const days = Array.from(new Set(daily.map((p) => p.d))).sort();
  const byAgent = new Map<string, Map<string, number>>();
  for (const p of daily) {
    if (!byAgent.has(p.agent)) byAgent.set(p.agent, new Map());
    byAgent.get(p.agent)!.set(p.d, p.calls);
  }
  const top = [...byAgent.entries()]
    .map(([a, m]) => ({ a, total: [...m.values()].reduce((s, v) => s + v, 0) }))
    .sort((x, y) => y.total - x.total).slice(0, 6);
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500">{en ? "Growth · 30 days" : "Crecimiento · 30 días"}</p>
      {top.length === 0 ? <div className="flex h-[200px] items-center justify-center text-sm text-neutral-400">{en ? "No data yet" : "Aún sin datos"}</div>
        : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {top.map(({ a }) => {
              const m = byAgent.get(a) ?? new Map<string, number>();
              const series = days.map((d) => ({ d, calls: m.get(d) ?? 0 }));
              return (
                <div key={a}>
                  <p className="mb-1 truncate text-xs font-bold text-neutral-700">{nameOf(a)}</p>
                  <ResponsiveContainer width="100%" height={56}>
                    <LineChart data={series} margin={{ top: 2, right: 2, bottom: 0, left: 2 }}>
                      <YAxis hide domain={[0, "dataMax"]} />
                      <Line type="monotone" dataKey="calls" stroke={col.primary} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              );
            })}
          </div>)}
    </div>
  );
}
