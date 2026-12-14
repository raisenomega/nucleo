import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";

// FF-13d.1 · Línea de total en "Tu Negocio": ahorro estimado al someter este mes (suma del paquete del mes).
// BORRADOR legal-first; el número viene del mismo paquete que alimenta cada fila. Oculto si no hay cifra.
export function ForenseMineTotal({ total }: { total: number }) {
  const { t } = useI18n();
  if (total <= 0) return null;
  return (
    <div className="rounded-2xl border border-border bg-emerald-50 p-4">
      <div className="text-sm font-bold text-emerald-700">{t("forenseMineTotalLabel")}: {formatCurrency(total)}</div>
      <p className="mt-1 text-xs text-muted-foreground">{t("forenseMineTotalHint")}</p>
    </div>
  );
}
