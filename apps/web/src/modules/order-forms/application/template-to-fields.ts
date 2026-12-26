import type { EditorField } from "@order-forms/domain/order-form-field.types";
import type { FormTemplate, TemplateOption } from "@order-forms/domain/form-template.types";

// Valor estable ASCII a partir del label en inglés (sirve de value de la opción y de cond.value).
function slug(en: string): string {
  return en.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function toOptions(opts: TemplateOption[]) {
  return opts.map((o) => ({ value: slug(o.en), label_es: o.es, label_en: o.en }));
}

// Expande una plantilla a campos de editor listos para persistir (uuid real + defaults).
export function templateToFields(tpl: FormTemplate): EditorField[] {
  return tpl.fields.map((f, i) => ({
    id: crypto.randomUUID(),
    kind: f.kind,
    fieldKey: f.key,
    orderIndex: (i + 1) * 10,
    labelEs: f.es,
    labelEn: f.en,
    placeholderEs: "",
    placeholderEn: "",
    required: !!f.required,
    groupName: "",
    validation: {},
    options: f.options ? toOptions(f.options) : [],
    conditionalOn: f.cond ?? null,
  }));
}
