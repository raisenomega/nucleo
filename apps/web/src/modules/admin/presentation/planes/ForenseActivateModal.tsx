import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/brand-context";
import { CenteredModal } from "@shared/components/CenteredModal";
import { PLANES_COPY } from "./planes.copy";
import { FORENSE_ADDON } from "./addons.data";
import { useForenseActivate } from "./forense-activate";
import { ForenseMonthGrid } from "./ForenseMonthGrid";

// Modal [Activar] (regla dura §1-bis): mes corriente (casilla si no suscrito) + calendario de meses
// anteriores (año + 12 meses, casilla solo en los comprables). Total $99 × N; botón anti-trampa.
export function ForenseActivateModal({ onClose }: { onClose: () => void }) {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const active = useBrand().forenseAddonActive;
  const [sub, setSub] = useState(!active);
  const { rows, sel, toggle, busy, pay } = useForenseActivate(c.activateErr);
  const price = Number(FORENSE_ADDON.price);
  const count = sel.size + (sub ? 1 : 0);
  const total = count * price;
  const curLabel = new Date().toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { month: "long", year: "numeric" });
  return (
    <CenteredModal title={c.activateTitle} icon={<ShieldCheck className="h-4 w-4 text-amber-500" />} onClose={onClose} closeLabel={c.dismiss}>
      <div className="space-y-5">
        <section>
          <div className="text-sm font-bold text-foreground">{c.activateCurrentTitle}</div>
          {active ? (
            <p className="mt-1 text-sm text-emerald-700">{c.activateCurrentActive}</p>
          ) : (
            <label className="mt-2 flex items-start gap-2 text-sm text-foreground">
              <input type="checkbox" checked={sub} onChange={(e) => setSub(e.target.checked)} className="mt-0.5" />
              <span><span className="font-bold capitalize">{curLabel}</span> <span className="text-muted-foreground">· {c.activateCurrentOn}</span></span>
            </label>
          )}
        </section>
        <ForenseMonthGrid rows={rows} sel={sel} toggle={toggle} />
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm text-muted-foreground">{c.activateTotal}</span>
          <span className="text-2xl font-bold text-foreground">${total}</span>
        </div>
        <button type="button" disabled={busy} onClick={() => (count === 0 ? onClose() : void pay(sub))}
          className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-600 disabled:opacity-60">
          {count === 0 ? c.activateUptodate : `${c.activatePay} $${total}`}
        </button>
      </div>
    </CenteredModal>
  );
}
