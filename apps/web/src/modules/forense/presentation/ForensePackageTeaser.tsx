import { Lock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";

export interface PkgTeaser {
  section_count: number;
  deductions_analyzed: number;
  mode: string;
  generated_at: string;
}

// Teaser del paquete BLOQUEADO: la forma del valor (secciones + deducciones analizadas) sin cifras ni texto
// vendible + CTA desbloquear. El aviso de cumplimiento es gratis aparte (Decisión A); esto no causa incumplimiento.
export function ForensePackageTeaser({ teaser }: { teaser: PkgTeaser }) {
  const { t } = useI18n();
  return (
    <div className="space-y-3 px-5 pb-5">
      <div className="flex flex-wrap items-center gap-2">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-bold text-foreground">{t("forensePkgReady")}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
          {teaser.section_count} {t("forensePkgSections")}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
          {teaser.deductions_analyzed} {t("forensePkgDeductionsAnalyzed")}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{t("forensePkgUnlockMsg")}</p>
      <Link to="/planes" className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
        {t("forensePkgUnlock")}
      </Link>
    </div>
  );
}
