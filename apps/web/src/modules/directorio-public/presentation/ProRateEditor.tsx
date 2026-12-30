import { useProRate } from "@directorio-public/presentation/useProRate.hook";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R20 · Editor de la tarifa por hora estructurada del pro (min/max). Guarda aparte y recarga.
export function ProRateEditor({ c, onReload }: { c: ProPortalCopy; onReload: () => void }) {
  const { min, max, setMin, setMax, submit, busy, err } = useProRate(onReload);
  const num = (v: number | null, on: (n: number | null) => void, ph: string) => (
    <input type="number" min={0} value={v ?? ""} placeholder={ph}
      onChange={(e) => on(e.target.value === "" ? null : Number(e.target.value))}
      className="w-full rounded-lg bg-secondary p-2 text-sm text-foreground" />
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-2 rounded-lg bg-secondary/40 p-3">
      <h3 className="text-sm font-bold text-foreground">{c.rateTitle}</h3>
      <div className="grid grid-cols-2 gap-2">{num(min, setMin, c.rateMin)}{num(max, setMax, c.rateMax)}</div>
      {err && <p className="text-xs text-destructive">{err}</p>}
      <button type="submit" disabled={busy} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : c.rateSave}</button>
    </form>
  );
}
