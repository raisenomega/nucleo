import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { useI18n } from "@shared/i18n";

// Barras verticales: interacciones y aciertos por agente (nombres reales). Un solo hue núcleo con dos
// opacidades (part-to-whole: aciertos ⊆ interacciones). Datos reales de get_my_agent_performance.
export function AgentBarsChart({ rows }: { rows: { name: string; calls: number; ok: number }[] }) {
  const { locale } = useI18n();
  const en = locale === "en";
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500">{en ? "Interactions by agent" : "Interacciones por agente"}</p>
      {rows.length === 0 ? <div className="flex h-[280px] items-center justify-center text-sm text-neutral-400">{en ? "No data yet" : "Aún sin datos"}</div>
        : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={rows} margin={{ top: 4, right: 8, bottom: 48, left: -12 }}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" opacity={0.5} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="var(--color-muted-foreground)" interval={0} angle={-35} textAnchor="end" height={56} />
              <YAxis tick={{ fontSize: 11 }} width={36} stroke="var(--color-muted-foreground)" />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="calls" name={en ? "Interactions" : "Interacciones"} fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ok" name={en ? "Hits" : "Aciertos"} fill="var(--color-primary)" fillOpacity={0.4} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>)}
    </div>
  );
}
