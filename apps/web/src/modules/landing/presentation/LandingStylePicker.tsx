import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import type { LucideIcon } from "lucide-react";
import { Check, Eye, ExternalLink, LayoutTemplate, Sparkles, AlignLeft, Gem, Building2 } from "lucide-react";
import type { LandingStyle } from "@landing/domain/landing-style.types";

type StyleCard = { id: string; nameKey: TranslationKey; descKey?: TranslationKey; icon: LucideIcon; ready: boolean };
const CARDS: StyleCard[] = [
  { id: "clasico", nameKey: "lstClasicoName", descKey: "lstClasicoDesc", icon: LayoutTemplate, ready: true },
  { id: "moderno", nameKey: "lstModernoName", icon: Sparkles, ready: false },
  { id: "minimal", nameKey: "lstMinimalName", icon: AlignLeft, ready: false },
  { id: "boutique", nameKey: "lstBoutiqueName", icon: Gem, ready: false },
  { id: "corporativo", nameKey: "lstCorporativoName", icon: Building2, ready: false },
];

type Props = { value: LandingStyle; onSelect: (s: LandingStyle) => void; saving: boolean; publicHost: string };

export function LandingStylePicker({ value, onSelect, saving, publicHost }: Props) {
  const { t } = useI18n();
  const openPreview = () => { if (publicHost) window.open(`https://${publicHost}`, "_blank", "noopener,noreferrer"); };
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
              <button type="button" disabled={!publicHost} onClick={openPreview}
                title={publicHost ? undefined : t("landingPreviewNoDomain")}
                className="inline-flex w-fit items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-bold text-foreground transition hover:border-primary/60 disabled:cursor-not-allowed disabled:opacity-50">
                <Eye className="h-3 w-3" aria-hidden />{t("preview")}<ExternalLink className="h-3 w-3" aria-hidden />
              </button>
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
