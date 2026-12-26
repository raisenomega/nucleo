import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useModalBack } from "@shared/hooks/useModalBack";
import { useDialogFocus } from "@shared/hooks/useDialogFocus";
import { MANUAL_METHODS, type PaymentMethod, type PaymentMethodDraft, type MethodKey } from "@landing/domain/payment-method.types";

const EMPTY: PaymentMethodDraft = { method_key: "ath_movil_manual", is_active: true, is_default: false, display_name: {}, config: {}, display_order: 99 };
const F = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
const LABEL_KEY: Partial<Record<MethodKey, TranslationKey>> = { ath_movil_manual: "pmAthManual", cash_on_delivery: "pmCash", bank_transfer: "pmBankTransfer", offline_coordination: "pmOffline" };

// Modal crear/editar método de pago MANUAL. Los campos de config cambian según el method_key. El bytea de
// gateways no aplica aquí — solo texto. method_key es readonly al editar (cambia el contrato del checkout).
export function PaymentMethodDialog({ initial, onClose, onSave }: { initial: PaymentMethod | null; onClose: () => void; onSave: (d: PaymentMethodDraft) => void }) {
  const { t } = useI18n();
  const [d, setD] = useState<PaymentMethodDraft>(EMPTY);
  // a11y como ScreenModal: botón "atrás" cierra, Escape cierra (solo el modal superior), foco atrapado+devuelto.
  useModalBack(onClose);
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef, onClose);
  useEffect(() => setD(initial ?? EMPTY), [initial]);
  const set = (p: Partial<PaymentMethodDraft>) => setD((x) => ({ ...x, ...p }));
  const setCfg = (p: Partial<PaymentMethodDraft["config"]>) => setD((x) => ({ ...x, config: { ...x.config, ...p } }));
  const k = d.method_key;
  if (typeof document === "undefined") return null;
  // Portal a document.body: anidado dentro de ScreenModal (transform md:-translate + overflow) un fixed hijo quedaría
  // atrapado/recortado en la caja del modal; el portal lo saca al viewport. z-[70] supera el z-[60] del ScreenModal.
  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" className="max-h-[85vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-xl border border-border bg-card p-5 outline-none" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-lg font-bold text-foreground">{d.id ? t("editPaymentMethod") : t("newPaymentMethod")}</h2>
        <label className="text-xs text-muted-foreground">{t("pmType")}
          <select className={F} disabled={!!d.id} value={k} onChange={(e) => set({ method_key: e.target.value as MethodKey })}>
            {MANUAL_METHODS.map((m) => { const lk = LABEL_KEY[m]; return <option key={m} value={m}>{lk ? t(lk) : m}</option>; })}</select></label>
        <div>
          <label className="mb-1 block text-xs font-bold text-muted-foreground">{t("pmVisibleName")}</label>
          <div className="grid grid-cols-2 gap-2">
            <input className={F} placeholder="ES" value={d.display_name.es ?? ""} onChange={(e) => set({ display_name: { ...d.display_name, es: e.target.value } })} />
            <input className={F} placeholder="EN" value={d.display_name.en ?? ""} onChange={(e) => set({ display_name: { ...d.display_name, en: e.target.value } })} />
          </div>
        </div>
        {k === "ath_movil_manual" && <input className={F} placeholder={t("pmAthNumber")} value={d.config.ath_number ?? ""} onChange={(e) => setCfg({ ath_number: e.target.value })} />}
        {k === "bank_transfer" && <textarea className={F} rows={2} placeholder={t("pmBankDetails")} value={d.config.account_details ?? ""} onChange={(e) => setCfg({ account_details: e.target.value })} />}
        {k !== "offline_coordination" && (
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">{t("pmInstructions")}</label>
            <div className="grid grid-cols-2 gap-2">
              <textarea className={F} rows={3} placeholder="ES" value={d.config.instructions_es ?? ""} onChange={(e) => setCfg({ instructions_es: e.target.value })} />
              <textarea className={F} rows={3} placeholder="EN" value={d.config.instructions_en ?? ""} onChange={(e) => setCfg({ instructions_en: e.target.value })} />
            </div>
          </div>)}
        <label className="flex items-center gap-2 text-sm text-foreground"><input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} />{t("active")}</label>
        <div className="flex gap-2">
          <button type="button" onClick={() => onSave(d)} className="flex-1 rounded-lg bg-primary py-2 text-sm font-bold text-primary-foreground">{t("save")}</button>
          <button type="button" onClick={onClose} className="rounded-lg bg-secondary px-4 py-2 text-sm text-foreground">{t("cancel")}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
