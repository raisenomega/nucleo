import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/brand-context";
import { ForenseTeaser } from "@forense/presentation/ForenseTeaser";

// Shell de la sesión Equipo Forense (FF-1). Ramifica por el flag per-tenant del add-on:
// inactivo -> teaser/upsell honesto; activo -> esqueleto (el feed mensual llega en FF-5).
export function ForenseShell() {
  const { t } = useI18n();
  const brand = useBrand();
  return (
    <div className="space-y-4 p-4 md:p-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground">
        <ShieldCheck className="h-6 w-6 text-primary" /> {t("navForense")}
      </h1>
      {brand.forenseAddonActive ? (
        <div className="max-w-2xl space-y-2 rounded-2xl border border-border bg-card p-6">
          <p className="text-sm font-bold text-foreground">{t("forenseActiveTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("forenseActiveBody")}</p>
        </div>
      ) : (
        <ForenseTeaser />
      )}
    </div>
  );
}
