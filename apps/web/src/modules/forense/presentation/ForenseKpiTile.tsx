// FF-13a · Tile KPI del cockpit de /forense (bloque Estado operativo). Etiqueta + valor + sub opcional.
export function ForenseKpiTile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "ok" }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1.5 text-lg font-bold text-foreground">{value}</div>
      {sub && <div className={`mt-0.5 text-xs ${tone === "ok" ? "font-bold text-emerald-600" : "text-muted-foreground"}`}>{sub}</div>}
    </div>
  );
}
