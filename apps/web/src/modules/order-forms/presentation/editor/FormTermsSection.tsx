import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { isReady } from "@shared/types/fetch-state.types";
import { useOrderForm } from "@order-forms/application/useOrderForm.hook";
import { needsTermsReview } from "@order-forms/domain/terms-review";
import { supabaseOrderFormsRepository as repo } from "@order-forms/infrastructure/supabase-order-forms.repository";
import { TermsEditor } from "@order-forms/presentation/editor/TermsEditor";

// Edita los T&C del formulario de un ítem (servicio/producto) SIN salir de su modal: carga el form por formId,
// abre TermsEditor y guarda en tenant_order_forms.terms_es/en. Mismo patrón/preview que ve el cliente al comprar.
export function FormTermsSection({ formId }: { formId: string }) {
  const { t } = useI18n(); const toast = useToast();
  const { state } = useOrderForm(repo, formId);
  const [open, setOpen] = useState(false);
  const [es, setEs] = useState(""); const [en, setEn] = useState("");
  const [busy, setBusy] = useState(false); const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (isReady(state) && !loaded) { setEs(state.data.termsEs); setEn(state.data.termsEn); setLoaded(true); }
  }, [state, loaded]);
  if (!isReady(state)) return null;
  async function save() {
    setBusy(true); const r = await repo.saveTerms(formId, es, en); setBusy(false);
    if (r.ok) { toast.success(t("saved")); setOpen(false); } else toast.error(t("ofErr"));
  }
  return (
    <div className="space-y-1 rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-bold text-foreground"><ScrollText className="h-4 w-4" />{t("tcTitle")}</span>
        <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground">{t("edit")}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t("tcItemHint")}</p>
      {needsTermsReview(es, en) && <p className="rounded-md bg-amber-500/10 p-2 text-xs text-amber-700">{t("tcDefaultBanner")}</p>}
      {open && <TermsEditor es={es} en={en} onEs={setEs} onEn={setEn} onClose={() => setOpen(false)} onSave={() => void save()} saving={busy} />}
    </div>
  );
}
