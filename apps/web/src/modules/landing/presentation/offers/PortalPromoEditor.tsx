import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { usePromoOffer } from "@landing/application/usePromoOffer.hook";
import type { PromoOffer } from "@landing-public/domain/promo-offer.types";

// Editor del banner de oferta del PORTAL del cliente (tenant_landing_config.promo_offer).
// Recortado a los 6 campos que PortalPromoBanner realmente lee; preserva el resto del jsonb (no borra el legacy).
export function PortalPromoEditor() {
  const { t } = useI18n();
  const { offer, ready, save } = usePromoOffer();
  const [f, setF] = useState<PromoOffer>({});
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => { if (ready) setF(offer); }, [ready]);
  const set = (p: Partial<PromoOffer>) => { setOk(false); setF((c) => ({ ...c, ...p })); };
  const fld = "mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm";
  const inp = (k: "badge" | "title" | "description", lbl: string) => <label className="block text-sm font-medium">{lbl}<input value={f[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} className={fld} /></label>;
  const num = (k: "promo_price" | "regular_price", lbl: string) => <label className="block text-sm font-medium">{lbl}<input type="number" step="0.01" min={0} value={f[k] ?? ""} onChange={(e) => set({ [k]: Number(e.target.value) })} className={fld} /></label>;
  async function submit() { setBusy(true); const r = await save(f); setBusy(false); setOk(r); if (!r) window.alert(t("spErr")); }
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{t("swPortalOfferHint")}</p>
      {inp("badge", t("promoBadge"))}{inp("title", t("promoTitleField"))}{inp("description", t("promoDescField"))}
      <div className="grid grid-cols-2 gap-3">{num("promo_price", t("promoPriceField"))}{num("regular_price", t("promoRegularField"))}</div>
      <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={f.is_active ?? false} onChange={(e) => set({ is_active: e.target.checked })} className="h-4 w-4" /> {t("promoActiveField")}</label>
      {ok && <p className="text-sm text-green-600 dark:text-green-400">{t("saved")}</p>}
      <button type="button" disabled={busy} onClick={() => void submit()} className="w-full rounded-lg bg-primary py-2.5 font-bold text-primary-foreground disabled:opacity-50">{t("save")}</button>
    </div>
  );
}
