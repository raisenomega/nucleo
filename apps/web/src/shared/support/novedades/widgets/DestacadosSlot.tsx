import { Pin } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Espacio DESTACADOS (donde antes iban los fijados): slot honesto para anunciantes del tenant (por venir).
export function DestacadosSlot() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-48 flex-1 flex-col">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("nvDestacados")}</p>
      <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/40 p-6 text-center">
        <Pin className="h-6 w-6 text-primary" />
        <span className="text-sm text-muted-foreground">{t("nvAnunciaAqui")}</span>
      </div>
    </div>
  );
}
