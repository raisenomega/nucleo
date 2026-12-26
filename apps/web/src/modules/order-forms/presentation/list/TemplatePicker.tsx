import { FilePlus2, LayoutTemplate } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FORM_TEMPLATES } from "@order-forms/domain/templates";
import type { FormTemplate } from "@order-forms/domain/form-template.types";

export function TemplatePicker({ selectedId, onSelect }: {
  selectedId: string | null; onSelect: (tpl: FormTemplate | null) => void;
}) {
  const { t, locale } = useI18n();
  const card = (active: boolean) =>
    `rounded-lg border p-3 text-left transition ${active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`;
  const nm = (tp: FormTemplate) => (locale === "en" ? tp.nameEn : tp.nameEs);
  const ds = (tp: FormTemplate) => (locale === "en" ? tp.descEn : tp.descEs);
  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-foreground">{t("ofStartFromTemplate")}</span>
      <p className="text-xs text-muted-foreground">{t("ofTemplateHint")}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => onSelect(null)} className={card(selectedId === null)}>
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><FilePlus2 className="h-4 w-4" />{t("ofStartBlank")}</span>
          <span className="mt-1 block text-xs text-muted-foreground">{t("ofTemplateBlankDesc")}</span>
        </button>
        {FORM_TEMPLATES.map((tp) => (
          <button key={tp.id} type="button" onClick={() => onSelect(tp)} className={card(selectedId === tp.id)}>
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><LayoutTemplate className="h-4 w-4" />{nm(tp)}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{ds(tp)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
