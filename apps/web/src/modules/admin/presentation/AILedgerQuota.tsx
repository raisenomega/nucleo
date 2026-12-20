import { CircleCheck, TriangleAlert, OctagonAlert } from "lucide-react";
import { formatCurrency } from "@shared/lib/format";
import type { QuotaRow, QuotaBand } from "@admin/application/useAIQuota.hook";

const BAND: Record<QuotaBand, { icon: typeof CircleCheck; cls: string; label: string }> = {
  ok: { icon: CircleCheck, cls: "bg-emerald-500/10 text-emerald-600", label: "En cuota" },
  warn: { icon: TriangleAlert, cls: "bg-amber-500/15 text-amber-600", label: "Cerca del tope" },
  full: { icon: OctagonAlert, cls: "bg-red-500/15 text-red-600", label: "Tope alcanzado" },
};

// Chip compacto para la grilla: icono + %. Solo Starter (los demas no reciben fila).
export function QuotaChip({ q }: { q: QuotaRow }) {
  const b = BAND[q.band];
  const Icon = b.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${b.cls}`}
      title={`${q.used_msgs}/${q.cap_msgs} msgs · ${formatCurrency(q.used_usd)}/${formatCurrency(q.cap_usd)}`}>
      <Icon className="h-3.5 w-3.5" />{q.pct}%
    </span>
  );
}

// Bloque de detalle dentro del modal del tenant: banda + las dos barras (msgs y gasto).
export function QuotaBlock({ q }: { q: QuotaRow }) {
  const b = BAND[q.band];
  const Icon = b.icon;
  const pctMsgs = Math.min(100, Math.round((q.used_msgs / q.cap_msgs) * 100));
  const pctUsd = Math.min(100, Math.round((q.used_usd / q.cap_usd) * 100));
  const bar = (label: string, used: string, cap: string, pct: number) => (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted-foreground"><span>{label}</span><span className="font-mono text-foreground">{used} / {cap}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className={`h-full ${b.cls}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
  return (
    <div className="space-y-3 rounded-lg border border-border p-3 text-sm">
      <div className="flex items-center gap-2 font-bold text-foreground">
        <Icon className="h-4 w-4" /> Cuota del mes (Starter) <span className={`rounded-full px-2 py-0.5 text-xs ${b.cls}`}>{b.label} · {q.pct}%</span>
      </div>
      {bar("Mensajes del agente web", String(q.used_msgs), String(q.cap_msgs), pctMsgs)}
      {bar("Gasto IA total", formatCurrency(q.used_usd), formatCurrency(q.cap_usd), pctUsd)}
    </div>
  );
}
