import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { TermsAccordion } from "@orders-public/presentation/TermsAccordion";

// Editor de T&C por-formulario (= por producto/servicio/paquete). Escribe tenant_order_forms.terms_es/en vía el
// Guardar principal. "Plantilla del negocio" escribe tenant_payment_config.default_order_terms_* → nuevos forms
// la heredan (trigger migr 84). Preview leíble con TermsAccordion (mismo patrón que ve el cliente al comprar).
export function TermsEditor({ es, en, onEs, onEn, onClose, onSave, saving, onSaveDefault, savingDefault }: {
  es: string; en: string; onEs: (v: string) => void; onEn: (v: string) => void; onClose: () => void;
  onSave?: () => void; saving?: boolean; onSaveDefault?: () => void; savingDefault?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl border border-border bg-background shadow-xl" onClick={(ev) => ev.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="text-base font-bold text-foreground">{t("tcTitle")}</h2>
          <button type="button" onClick={onClose} aria-label={t("ofClose")}><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4 overflow-y-auto p-4">
          <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">{t("tcHint")}</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">{t("tcEs")}</label>
              <textarea value={es} onChange={(ev) => onEs(ev.target.value)} rows={12}
                className="w-full rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground" />
              <TermsAccordion terms={es} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">{t("tcEn")}</label>
              <textarea value={en} onChange={(ev) => onEn(ev.target.value)} rows={12}
                className="w-full rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground" />
              <TermsAccordion terms={en} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{t("tcBoldHint")}</p>
        </div>
        <div className="flex flex-col gap-2 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          {onSaveDefault ? <p className="text-xs text-muted-foreground">{t("tcSaveDefaultHint")}</p> : <span />}
          <div className="flex shrink-0 gap-2">
            {onSaveDefault && <button type="button" disabled={savingDefault} onClick={onSaveDefault}
              className="rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground disabled:opacity-50">
              {savingDefault ? t("sending") : t("tcSaveDefault")}</button>}
            {onSave && <button type="button" disabled={saving} onClick={onSave}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
              {saving ? t("sending") : t("save")}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
