import type { useProRate } from "@directorio-public/presentation/useProRate.hook";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R20/R27 · Tarifa por hora del pro (min/max). Presentacional/controlado: el estado y el guardado viven
// en el editor (único botón "Guardar cambios"); aquí solo inputs.
export function ProRateEditor({ c, rate }: { c: ProPortalCopy; rate: ReturnType<typeof useProRate> }) {
  const { min, max, setMin, setMax } = rate;
  const num = (v: number | null, on: (n: number | null) => void, ph: string) => (
    <input type="number" min={0} value={v ?? ""} placeholder={ph}
      onChange={(e) => on(e.target.value === "" ? null : Number(e.target.value))}
      className="w-full rounded-lg bg-secondary p-2 text-sm text-foreground" />
  );
  return (
    <div className="space-y-2 rounded-lg bg-secondary/40 p-3">
      <h3 className="text-sm font-bold text-foreground">{c.rateTitle}</h3>
      <div className="grid grid-cols-2 gap-2">{num(min, setMin, c.rateMin)}{num(max, setMax, c.rateMax)}</div>
    </div>
  );
}
