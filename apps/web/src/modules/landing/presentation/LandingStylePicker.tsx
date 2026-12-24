import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { useTenantPublicHost } from "@shared/hooks/useTenantPublicHost";
import type { LucideIcon } from "lucide-react";
import { Check, Eye, ExternalLink, Globe, SlidersHorizontal, LayoutTemplate, Sparkles, AlignLeft, Gem, Building2 } from "lucide-react";
import type { LandingStyle } from "@landing/domain/landing-style.types";

type StyleCard = { id: string; nameKey: TranslationKey; descKey?: TranslationKey; icon: LucideIcon; ready: boolean };
const CARDS: StyleCard[] = [
  { id: "clasico", nameKey: "lstClasicoName", descKey: "lstClasicoDesc", icon: LayoutTemplate, ready: true },
  { id: "moderno", nameKey: "lstModernoName", descKey: "lstModernoDesc", icon: Sparkles, ready: true },
  { id: "minimal", nameKey: "lstMinimalName", descKey: "lstMinimalDesc", icon: AlignLeft, ready: true },
  { id: "boutique", nameKey: "lstBoutiqueName", descKey: "lstBoutiqueDesc", icon: Gem, ready: true },
  { id: "corporativo", nameKey: "lstCorporativoName", descKey: "lstCorporativoDesc", icon: Building2, ready: true },
];

type Props = { value: LandingStyle; onSelect: (s: LandingStyle) => void; saving: boolean };

export function LandingStylePicker({ value, onSelect, saving }: Props) {
  const { t } = useI18n();
  const host = useTenantPublicHost();
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CARDS.map((c) => {
        const Icon = c.icon;
        const selected = c.ready && value === c.id;
        return (
          <div key={c.id} className={`relative flex flex-col gap-2 rounded-xl border p-4 transition ${selected ? "border-primary bg-primary/5" : "border-border"} ${c.ready ? "hover:border-primary/60" : "opacity-60"}`}>
            <button type="button" disabled={!c.ready || saving} onClick={() => { if (c.ready) onSelect(c.id as LandingStyle); }}
              className={`flex flex-col items-start gap-2 text-left ${c.ready ? "" : "cursor-not-allowed"}`}>
              <Icon className="h-6 w-6 text-primary" aria-hidden />
              <span className="font-bold text-foreground">{t(c.nameKey)}</span>
              <span className="text-xs text-muted-foreground">{c.ready && c.descKey ? t(c.descKey) : t("lpComingSoon")}</span>
            </button>
            {c.ready && (
              <div className="flex flex-wrap items-center gap-2">
                <Link to="/settings/landing/style/$style" params={{ style: c.id }}
                  className="inline-flex w-fit items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-bold text-foreground transition hover:border-primary/60">
                  <SlidersHorizontal className="h-3 w-3" aria-hidden />{t("edit")}
                </Link>
                <Link to="/settings/landing/preview/$style" params={{ style: c.id }} target="_blank" rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-bold text-foreground transition hover:border-primary/60">
                  <Eye className="h-3 w-3" aria-hidden />{t("preview")}<ExternalLink className="h-3 w-3" aria-hidden />
                </Link>
                {selected && host && (
                  <a href={`https://${host}`} target="_blank" rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-1 rounded-full border border-primary/40 px-2 py-0.5 text-xs font-bold text-primary transition hover:border-primary">
                    <Globe className="h-3 w-3" aria-hidden />{t("swViewMySite")}
                  </a>
                )}
              </div>
            )}
            {selected && (
              <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                <Check className="h-3 w-3" aria-hidden />{t("active")}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
