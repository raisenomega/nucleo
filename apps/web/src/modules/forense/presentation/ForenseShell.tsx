import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/brand-context";
import { ForenseTeaser } from "@forense/presentation/ForenseTeaser";

// Shell de Equipo Forense. La fila de cabecera (nota + botones) se muestra SIEMPRE;
// con el add-on activo se añade "Configurar modo" a esa misma fila (FF-2).
export function ForenseShell() {
  const { t } = useI18n();
  const brand = useBrand();
  return (
    <div className="space-y-4 p-4 md:p-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground">
        <ShieldCheck className="h-6 w-6 text-primary" /> {t("navForense")}
      </h1>
      <ForenseTeaser active={brand.forenseAddonActive} />
    </div>
  );
}
