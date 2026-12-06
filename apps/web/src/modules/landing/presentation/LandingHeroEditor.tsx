import { useI18n } from "@shared/i18n";
import { HighlightsEditor } from "@landing/presentation/HighlightsEditor";
import type { ItemHighlight } from "@shared/types/item-highlight.types";

type Hero = Record<string, unknown>;
// Editor de la sección hero landing del item (landing_hero jsonb). Toggle + copy ES/EN + foto + CTAs + features.
export function LandingHeroEditor({ value, onChange }: { value: Hero | null; onChange: (v: Hero) => void }) {
  const { t } = useI18n();
  const h = value ?? {};
  const set = (k: string, v: unknown) => onChange({ ...h, [k]: v });
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const inp = (k: string, ph: string, area = false) => area
    ? <textarea value={(h[k] as string) ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={ph} rows={2} className={fld} />
    : <input value={(h[k] as string) ?? ""} onChange={(e) => set(k, e.target.value)} placeholder={ph} className={fld} />;
  const lbl = "mb-1 block text-xs font-bold text-muted-foreground";
  const pair = (a: string, b: string, label: string, area = false) =>
    <div><label className={lbl}>{label}</label><div className="grid grid-cols-2 gap-2">{inp(a, "ES", area)}{inp(b, "EN", area)}</div></div>;
  const field = (k: string, label: string) =>
    <div><label className={lbl}>{label}</label>{inp(k, label)}</div>;
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <label className="flex items-center gap-2 text-sm font-medium text-foreground">
        <input type="checkbox" checked={h.is_enabled === true} onChange={(e) => set("is_enabled", e.target.checked)} className="h-4 w-4" />
        {t("heroSectionTitle")}
      </label>
      {h.is_enabled === true && (
        <>
          {pair("title_es", "title_en", t("heroTitle"))}
          {pair("subtitle_es", "subtitle_en", t("heroSubtitle"))}
          {pair("description_es", "description_en", t("heroDescription"), true)}
          <p className="text-xs text-muted-foreground">{t("heroMediaMovedHint")}</p>
          {pair("cta_primary_label_es", "cta_primary_label_en", t("heroCta1"))}
          {pair("cta_secondary_label_es", "cta_secondary_label_en", t("heroCta2"))}
          {field("cta_secondary_target_service_slug", t("heroCta2Target"))}
          <HighlightsEditor value={(Array.isArray(h.features) ? h.features : []) as ItemHighlight[]} onChange={(v) => set("features", v)} />
        </>
      )}
    </div>
  );
}
