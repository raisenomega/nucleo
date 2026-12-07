import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useI18n } from "@shared/i18n";
import { useChartColors } from "@shared/hooks/useChartColors";

// Dona de los más usados (participación de interacciones). Un solo hue núcleo (ámbar real) con opacidad por
// magnitud; identidad por etiqueta/leyenda (nombre), nunca por color solo. Gap de 2px. Top 6 + Otros.
const OP = [1, 0.78, 0.6, 0.46, 0.34, 0.24];

export function AgentShareDonut({ rows }: { rows: { name: string; calls: number }[] }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const col = useChartColors();
  const top = rows.slice(0, 6);
  const rest = rows.slice(6).reduce((s, r) => s + r.calls, 0);
  const data = rest > 0 ? [...top, { name: en ? "Others" : "Otros", calls: rest }] : top;
  const has = data.some((d) => d.calls > 0);
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500">{en ? "Most used" : "Más usados"}</p>
      {!has ? <div className="flex h-[240px] items-center justify-center text-sm text-neutral-400">{en ? "No data yet" : "Aún sin datos"}</div>
        : (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={data} dataKey="calls" nameKey="name" innerRadius={48} outerRadius={84} paddingAngle={2}>
                {data.map((d, i) => <Cell key={d.name} fill={col.primary} fillOpacity={OP[i] ?? 0.18} stroke={col.card} strokeWidth={2} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>)}
    </div>
  );
}
