import { ChevronDown } from "lucide-react";
import { useI18n } from "@shared/i18n";

export type MonthOpt = { month: string; label: string };

// Formatea "2026-11-01" → "Noviembre 2026" (capitalizado) según locale. Vive aquí porque es cosa del selector.
export function fmtMonth(s: string, loc: string) {
  const d = new Date(s + "T00:00:00").toLocaleDateString(loc, { month: "long", year: "numeric" });
  return d.charAt(0).toUpperCase() + d.slice(1);
}

// Selector de mes del bloque VALOR (FF-13d): chevron desplegable; el dueño elige el mes y el panel muestra
// los datos reales de ESE mes (libros + paquete). <select> nativo = accesible y corto.
export function ForenseMonthSelect({ value, options, onChange }: { value: string; options: MonthOpt[]; onChange: (m: string) => void }) {
  const { t } = useI18n();
  return (
    <div className="relative inline-flex items-center">
      <select aria-label={t("forenseValueMonthLabel")} value={value} onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-full border border-border bg-card py-1 pl-3 pr-8 text-xs font-bold text-foreground">
        {options.map((o) => (<option key={o.month} value={o.month}>{o.label}</option>))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-muted-foreground" />
    </div>
  );
}
