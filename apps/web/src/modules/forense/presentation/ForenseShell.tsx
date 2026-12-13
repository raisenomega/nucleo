import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/brand-context";
import { ForenseTeaser } from "@forense/presentation/ForenseTeaser";
import { ForenseComplianceNotice } from "@forense/presentation/ForenseComplianceNotice";

// Shell de Equipo Forense. Fila de cabecera siempre visible; con add-on activo se añade
// "Configurar modo" (FF-2). El aviso de cumplimiento (FF-3) va SIEMPRE, fuera de todo gate.
export function ForenseShell() {
  const { t } = useI18n();
  const brand = useBrand();
  return (
    <div className="space-y-5 p-4 md:p-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground">
        <ShieldCheck className="h-6 w-6 text-primary" /> {t("navForense")}
      </h1>
      <ForenseTeaser active={brand.forenseAddonActive} />
      <ForenseComplianceNotice />
    </div>
  );
}
