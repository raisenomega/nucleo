import type { ReactNode } from "react";
import { ChevronUp, ChevronDown, Eye, EyeOff } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import type { SectionKey, SectionToggle } from "@landing/domain/landing-style-overrides.types";

// Lista de secciones del estilo: encender/apagar (Eye) + subir/bajar (orden). El estado lo lleva el editor; acá
// solo se emite el array completo en cada cambio. Las secciones nuevas (ej. about) nacen OFF desde el DEFAULT.
const LABELS: Record<SectionKey, TranslationKey> = {
  about: "swSecAbout", service_pages: "swSecServicePages", categories: "swSecCategories", products: "swSecProducts",
  services: "swSecServices", packages: "swSecPackages", testimonials: "swSecTestimonials", faqs: "swSecFaqs",
};

export function StyleSectionsField({ value, onChange, onManage, manageable, footerRows }: { value: SectionToggle[]; onChange: (next: SectionToggle[]) => void; onManage?: (key: SectionKey) => void; manageable?: SectionKey[]; footerRows?: ReactNode }) {
  const { t } = useI18n();
  const toggle = (i: number) => onChange(value.map((s, j) => (j === i ? { ...s, enabled: !s.enabled } : s)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = value.slice();
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {value.map((s, i) => (
        <li key={s.key} className="flex items-center justify-between gap-2 p-2">
          <span className={`text-sm ${s.enabled ? "font-medium text-foreground" : "text-muted-foreground"}`}>{t(LABELS[s.key])}</span>
          <div className="flex items-center gap-1">
            {onManage && (!manageable || manageable.includes(s.key)) && (
              <button type="button" onClick={() => onManage(s.key)}
                className="rounded-md border border-border px-2 py-1 text-xs font-bold text-muted-foreground transition hover:text-foreground">{t("swManage")}</button>
            )}
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t("swMoveUp")}
              className="rounded-md border border-border p-1 text-muted-foreground transition hover:text-foreground disabled:opacity-30"><ChevronUp className="h-4 w-4" aria-hidden /></button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={t("swMoveDown")}
              className="rounded-md border border-border p-1 text-muted-foreground transition hover:text-foreground disabled:opacity-30"><ChevronDown className="h-4 w-4" aria-hidden /></button>
            <button type="button" onClick={() => toggle(i)} aria-label={s.enabled ? t("swHide") : t("swShow")}
              className={`rounded-md border p-1 transition ${s.enabled ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
              {s.enabled ? <Eye className="h-4 w-4" aria-hidden /> : <EyeOff className="h-4 w-4" aria-hidden />}</button>
          </div>
        </li>
      ))}
      {footerRows}
    </ul>
  );
}
