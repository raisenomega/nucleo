import { ShieldCheck, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";

// Modal comercial grande del Equipo Forense (lo abre el chevron del teaser).
// Texto extenso netamente comercial + beneficios en checkmarks. Sin marca de cliente.
export function ForenseExplainerModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const bens = [t("forenseBen1"), t("forenseBen2"), t("forenseBen3"), t("forenseBen4"), t("forenseBen5"), t("forenseBen6")];
  return (
    <CenteredModal title={t("navForense")} icon={<ShieldCheck className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={t("forenseClose")}>
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-muted-foreground">{t("forenseModalIntro")}</p>
        <p className="rounded-xl border-l-4 border-primary bg-secondary px-4 py-3 text-sm font-bold text-foreground">{t("forenseModalWedge")}</p>
        <ul className="space-y-2.5">
          {bens.map((b, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {b}
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("forenseModalClose")}</p>
      </div>
    </CenteredModal>
  );
}
