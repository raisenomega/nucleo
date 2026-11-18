import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { parseFreq, freqValue, freqLabel, type FreqUnit } from "@landing/presentation/frequency.util";
import type { FieldOption } from "@order-forms/domain/order-form-field.types";

// Editor de frecuencias: cada fila = [Cada N] [semanas/meses] [precio recurrente] [borrar] + añadir.
// El value se compone `Nw`/`Nm` y las etiquetas se autogeneran. El `price` es lo que cobra el motor.
export function FrequencyEditor({ options, onChange }: { options: FieldOption[]; onChange: (o: FieldOption[]) => void }) {
  const { t } = useI18n();
  const num = (s: string) => (s === "" ? null : Number(s));
  const setRow = (i: number, p: Partial<FieldOption>) => onChange(options.map((o, k) => (k === i ? { ...o, ...p } : o)));
  const setFreq = (i: number, count: number, unit: FreqUnit) =>
    setRow(i, { value: freqValue(count, unit), label_es: freqLabel(count, unit, false), label_en: freqLabel(count, unit, true) });
  const sel = "rounded border border-border bg-background p-1 text-xs";
  return (
    <div className="space-y-2">
      {options.map((o, i) => {
        const f = parseFreq(o.value);
        return (
          <div key={i} className="flex flex-wrap items-center gap-1">
            <span className="text-xs text-muted-foreground">{t("freqEvery")}</span>
            <input type="number" min="1" value={f.count} onChange={(e) => setFreq(i, Number(e.target.value) || 1, f.unit)} className={`w-14 ${sel}`} />
            <select value={f.unit} onChange={(e) => setFreq(i, f.count, e.target.value as FreqUnit)} className={sel}>
              <option value="w">{t("freqWeeksUnit")}</option>
              <option value="m">{t("freqMonthsUnit")}</option>
            </select>
            <input type="number" step="0.01" min="0" value={o.price ?? ""} onChange={(e) => setRow(i, { price: num(e.target.value) })} placeholder={t("ofOptPrice")} className={`w-24 ${sel}`} />
            <button type="button" onClick={() => onChange(options.filter((_, k) => k !== i))} aria-label={t("delete")}><X className="h-4 w-4 text-destructive" /></button>
          </div>
        );
      })}
      <button type="button" onClick={() => onChange([...options, { value: freqValue(1, "m"), label_es: freqLabel(1, "m", false), label_en: freqLabel(1, "m", true), price: null }])}
        className="text-xs font-medium text-foreground underline">+ {t("freqAddFrequency")}</button>
    </div>
  );
}
