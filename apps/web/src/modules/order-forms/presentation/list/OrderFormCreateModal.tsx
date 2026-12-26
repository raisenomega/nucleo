import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { TemplatePicker } from "@order-forms/presentation/list/TemplatePicker";
import type { FormTemplate } from "@order-forms/domain/form-template.types";

export function OrderFormCreateModal({ busy, onCreate, onClose }: {
  busy: boolean; onCreate: (name: string, description: string, template: FormTemplate | null) => void; onClose: () => void;
}) {
  const { t, locale } = useI18n();
  const [name, setName] = useState(""); const [desc, setDesc] = useState("");
  const [tpl, setTpl] = useState<FormTemplate | null>(null); const [touched, setTouched] = useState(false);
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  function pick(next: FormTemplate | null) {
    setTpl(next);
    if (!touched) { setName(next ? (locale === "en" ? next.nameEn : next.nameEs) : ""); setDesc(next ? (locale === "en" ? next.descEn : next.descEs) : ""); }
  }
  return (
    <ScreenModal onClose={onClose}>
      <div className="space-y-3 p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("ofCreateTitle")}</h2>
        <TemplatePicker selectedId={tpl?.id ?? null} onSelect={pick} />
        <label className="block"><span className="mb-1 block text-sm font-medium">{t("ofName")}</span>
          <input value={name} onChange={(e) => { setTouched(true); setName(e.target.value); }} className={fld} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium">{t("ofDescription")}</span>
          <input value={desc} onChange={(e) => { setTouched(true); setDesc(e.target.value); }} className={fld} /></label>
        <div className="flex gap-2">
          <button type="button" disabled={busy || name.trim().length < 3} onClick={() => onCreate(name.trim(), desc.trim(), tpl)}
            className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{busy ? t("sending") : t("ofCreate")}</button>
          <button type="button" onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-foreground">{t("cancel")}</button>
        </div>
      </div>
    </ScreenModal>
  );
}
