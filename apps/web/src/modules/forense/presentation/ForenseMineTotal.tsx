import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { ForenseMonthSelect, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";

// FF-13d.1/2 · Encabezado de "Tu Negocio": selector de mes + total estimado al someter (suma del paquete del
// mes elegido). BORRADOR legal-first; el número viene del mismo paquete que alimenta cada fila.
export function ForenseMineTotal({ total, months, value, onChange }: { total: number; months: MonthOpt[]; value: string; onChange: (m: string) => void }) {
  const { t } = useI18n();
  if (months.length === 0 && total <= 0) return null;
  return (
    <div className="rounded-2xl border border-border bg-emerald-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-bold text-emerald-700">
          {total > 0 ? `${t("forenseMineTotalLabel")}: ${formatCurrency(total)}` : t("forenseMineTotalEmpty")}
        </div>
        {months.length > 0 && <ForenseMonthSelect value={value} options={months} onChange={onChange} />}
      </div>
      {total > 0 && <p className="mt-1 text-xs text-muted-foreground">{t("forenseMineTotalHint")}</p>}
    </div>
  );
}
