import { Lock, Unlock } from "lucide-react";
import { useI18n } from "@shared/i18n";

export interface OptimizerMonth {
  month: string;
  hasRun: boolean;
  status: string;
  unlocked: boolean;
}

// Fila de un mes del feed IGUALA. Candado honesto: desbloqueado (pagado) vs bloqueado (pendiente/por pagar).
export function ForenseMonthRow({ m }: { m: OptimizerMonth }) {
  const { t, locale } = useI18n();
  const label = new Date(`${m.month}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "es-ES", {
    month: "long",
    year: "numeric",
  });
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-4">
      <span className="text-sm font-bold capitalize text-foreground">{label}</span>
      {m.unlocked ? (
        <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Unlock className="h-3.5 w-3.5" /> {t("forensePkgUnlocked")}
        </span>
      ) : (
        <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
          <Lock className="h-3.5 w-3.5" /> {t("forensePkgLocked")}
        </span>
      )}
    </div>
  );
}
