import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { FieldOption } from "@order-forms/domain/order-form-field.types";

// Editor de tiers de cantidad para servicios one-time (installQty/containerSize/evaluationType). Cada fila =
// [value] [label ES] [label EN] [precio] [borrar] + añadir. El `value` SOLO es editable en filas nuevas; en las
// existentes se bloquea (cambiarlo rompería el link con el tier de la regla). El backend (migr 76) reconstruye los
// tiers desde las opciones al guardar. Un tier nuevo necesita value único + precio (lo valida el padre: tierIncomplete).
export function TierEditor({ options, locked, onChange }: { options: FieldOption[]; locked: Set<string>; onChange: (o: FieldOption[]) => void }) {
  const { t } = useI18n();
  const num = (s: string) => (s === "" ? null : Number(s));
  const setRow = (i: number, p: Partial<FieldOption>) => onChange(options.map((o, k) => (k === i ? { ...o, ...p } : o)));
  const inp = "flex-1 rounded border border-border bg-background p-1 text-xs";
  const pr = "w-20 rounded border border-border bg-background p-1 text-xs";
  return (
    <div className="space-y-2">
      {options.map((o, i) => {
        const fixed = locked.has(o.value);
        return (
          <div key={i} className="flex flex-wrap items-center gap-1">
            <input value={o.value} readOnly={fixed} onChange={(e) => setRow(i, { value: e.target.value })} placeholder={t("tierValue")}
              className={`w-16 rounded border border-border bg-background p-1 text-xs ${fixed ? "opacity-60" : ""}`} />
            <input value={o.label_es} onChange={(e) => setRow(i, { label_es: e.target.value })} placeholder="ES" className={inp} />
            <input value={o.label_en} onChange={(e) => setRow(i, { label_en: e.target.value })} placeholder="EN" className={inp} />
            <input type="number" step="0.01" min="0" value={o.price ?? ""} onChange={(e) => setRow(i, { price: num(e.target.value) })} placeholder={t("ofOptPrice")} className={pr} />
            <button type="button" onClick={() => onChange(options.filter((_, k) => k !== i))} aria-label={t("delete")}><X className="h-4 w-4 text-destructive" /></button>
          </div>
        );
      })}
      <button type="button" onClick={() => onChange([...options, { value: "", label_es: "", label_en: "", price: null }])}
        className="text-xs font-medium text-foreground underline">+ {t("ofAddOption")}</button>
    </div>
  );
}
