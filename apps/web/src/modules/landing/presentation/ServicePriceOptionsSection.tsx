import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { OptionsEditor } from "@order-forms/presentation/editor/OptionsEditor";
import { useServicePricing } from "@landing/presentation/useServicePricing.hook";

// Editor de precios/frecuencia embebido en el ServiceModal. Lista los campos de precio del formulario del
// servicio (frecuencia si es suscripción; cantidad/opción si es one-time) y reusa OptionsEditor para
// añadir/editar/eliminar cada fila de precio. Guarda con el save path probado (sincroniza regla + display).
export function ServicePriceOptionsSection({ formId }: { formId: string }) {
  const { t } = useI18n();
  const toast = useToast();
  const p = useServicePricing(formId);
  if (p.loading) return <p className="text-sm text-muted-foreground">…</p>;
  if (p.priced.length === 0) return null;
  async function onSave() {
    const r = await p.save();
    if (r?.ok) toast.success(t("saved")); else toast.error(t("uploadError"));
  }
  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <div>
        <h3 className="font-display text-sm font-bold text-foreground">{t("servicePricesTitle")}</h3>
        <p className="text-xs text-muted-foreground">{t("servicePricesHint")}</p>
      </div>
      {p.priced.map((f) => (
        <div key={f.id} className="space-y-1 border-t border-border pt-2">
          <span className="text-xs font-semibold text-foreground">{f.labelEs || f.fieldKey}</span>
          <OptionsEditor options={p.optionsOf(f)} onChange={(o) => p.setOptions(f.id, o)} />
        </div>
      ))}
      <button type="button" disabled={!p.dirty || p.busy} onClick={() => void onSave()}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {p.busy ? t("sending") : t("save")}
      </button>
    </div>
  );
}
