import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { OptionsEditor } from "@order-forms/presentation/editor/OptionsEditor";
import type { EditorField, FieldPatch } from "@order-forms/domain/order-form-field.types";

// Un add-on: nombre ES/EN + precio POR UNIDAD (validation.unit_price, × cantidad) + opciones de cantidad + borrar.
export function AddonRowEditor({ field, onPatch, onRemove }: {
  field: EditorField; onPatch: (p: FieldPatch) => void; onRemove: () => void;
}) {
  const { t } = useI18n();
  const v = field.validation as { unit_price?: number };
  const inp = "flex-1 rounded border border-border bg-background p-1 text-xs";
  return (
    <div className="space-y-2 rounded border border-border p-2">
      <div className="flex items-center gap-1">
        <input value={field.labelEs} onChange={(e) => onPatch({ labelEs: e.target.value })} placeholder="ES" className={inp} />
        <input value={field.labelEn} onChange={(e) => onPatch({ labelEn: e.target.value })} placeholder="EN" className={inp} />
        <button type="button" onClick={onRemove} aria-label={t("delete")}><X className="h-4 w-4 text-destructive" /></button>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">{t("ofAddonUnitPrice")}</span>
        <input type="number" step="0.01" min="0" value={v?.unit_price ?? ""}
          onChange={(e) => onPatch({ validation: { ...v, unit_price: e.target.value === "" ? 0 : Number(e.target.value) } })}
          className="w-28 rounded border border-border bg-background p-1 text-xs" />
      </label>
      <OptionsEditor options={field.options} onChange={(o) => onPatch({ options: o })} />
    </div>
  );
}
