import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useI18n } from "@shared/i18n";
import { useChartColors } from "@shared/hooks/useChartColors";
import { useMyUsageByAgent } from "@admin/application/useMyUsageByAgent.hook";
import { AgentPerformanceModal } from "./AgentPerformanceModal";

// Uso por agente del mes (barras horizontales). Serie única → hue núcleo (ámbar real vía useChartColors).
// "Ver todos" abre el modal de performance completo. labels = nombres reales. Estado vacío honesto.
export function UsageByAgentChart({ labels }: { labels?: Record<string, string> }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const col = useChartColors();
  const { data, loading } = useMyUsageByAgent();
  const [open, setOpen] = useState(false);
  const rows = data.slice(0, 8).map((a) => ({ name: labels?.[a.agent] ?? a.agent, calls: a.calls }));
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500">{en ? "Usage by agent · this month" : "Uso por agente · este mes"}</p>
      {loading ? <div className="flex h-[200px] items-center justify-center text-sm text-neutral-400">…</div>
        : rows.length === 0 ? <div className="flex h-[200px] items-center justify-center text-sm text-neutral-400">{en ? "No agent usage yet" : "Aún sin uso de agentes"}</div>
        : (
          <ResponsiveContainer width="100%" height={Math.max(200, rows.length * 34)}>
            <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 8 }}>
              <CartesianGrid horizontal={false} stroke={col.grid} opacity={0.6} />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke={col.axis} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={104} stroke={col.axis} />
              <Tooltip />
              <Bar dataKey="calls" name={en ? "Interactions" : "Interacciones"} fill={col.primary} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>)}
      <button type="button" onClick={() => setOpen(true)} className="mt-3 w-full text-center text-sm font-bold text-amber-600 hover:text-amber-700">{en ? "View all" : "Ver todos"}</button>
      {open && <AgentPerformanceModal onClose={() => setOpen(false)} />}
    </div>
  );
}
