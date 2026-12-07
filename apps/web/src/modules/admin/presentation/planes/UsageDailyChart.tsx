import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useI18n } from "@shared/i18n";
import { useMyUsageDaily } from "@admin/application/useMyUsageDaily.hook";

// Tendencia de interacciones (últimos 30 días). Serie única → sin leyenda; hue núcleo (var --color-primary).
// Hover por defecto. Estado vacío honesto si no hay historial. Datos reales de get_my_ai_usage_daily.
export function UsageDailyChart() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { data, loading } = useMyUsageDaily();
  const rows = data.map((p) => ({ name: p.d.slice(5), calls: p.calls }));
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500">{en ? "Interactions · last 30 days" : "Interacciones · últimos 30 días"}</p>
      {loading ? <div className="flex h-[200px] items-center justify-center text-sm text-neutral-400">…</div>
        : rows.length < 2 ? <div className="flex h-[200px] items-center justify-center text-sm text-neutral-400">{en ? "Not enough history yet" : "Aún sin historial suficiente"}</div>
        : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.5} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
              <YAxis tick={{ fontSize: 11 }} width={36} stroke="var(--color-muted-foreground)" />
              <Tooltip />
              <Area type="monotone" dataKey="calls" name={en ? "Interactions" : "Interacciones"} stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.18} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>)}
    </div>
  );
}
