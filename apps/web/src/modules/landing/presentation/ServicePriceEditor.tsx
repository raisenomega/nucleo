import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { TierEditor } from "@landing/presentation/TierEditor";
import { AddonRowEditor } from "@landing/presentation/AddonRowEditor";
import { FrequencyEditor } from "@landing/presentation/FrequencyEditor";
import { useServicePriceEditor } from "@landing/presentation/useServicePriceEditor.hook";
import type { OrderFormFull } from "@order-forms/domain/order-form.types";

// Sección "Precios y opciones" del modal del servicio. Carril A: edita precios de frecuencia/opción (sin añadir
// opciones nuevas → canAdd=false, evita el $0) y CRUD de add-ons (precio por unidad). Guarda por el save path probado.
export function ServicePriceEditor({ form }: { form: OrderFormFull }) {
  const { t } = useI18n();
  const toast = useToast();
  const p = useServicePriceEditor(form);
  async function onSave() {
    if (p.freqIncomplete) { toast.error(t("freqNeedsPrice")); return; }
    if (p.tierIncomplete) { toast.error(t("tierNeedsValuePrice")); return; }
    const r = await p.save();
    if (r?.ok) toast.success(t("saved")); else toast.error(t("uploadError"));
  }
  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <div>
        <h3 className="font-display text-sm font-bold text-foreground">{t("servicePricesTitle")}</h3>
        <p className="text-xs text-muted-foreground">{t("servicePricesHint")}</p>
      </div>
      {p.freqFields.map((f) => (
        <div key={f.id} className="space-y-1 border-t border-border pt-2">
          <span className="text-xs font-semibold text-foreground">{f.labelEs || f.fieldKey}</span>
          <FrequencyEditor options={f.options} onChange={(o) => p.patch(f.id, { options: o })} />
        </div>
      ))}
      {p.priceFields.map((f) => (
        <div key={f.id} className="space-y-1 border-t border-border pt-2">
          <span className="text-xs font-semibold text-foreground">{f.labelEs || f.fieldKey}</span>
          <TierEditor options={f.options} locked={p.lockedFor(f.id)} onChange={(o) => p.patch(f.id, { options: o })} />
        </div>
      ))}
      <div className="space-y-2 border-t border-border pt-2">
        <span className="text-xs font-semibold text-foreground">{t("servicePriceAddons")}</span>
        {p.addonFields.map((f) => (
          <AddonRowEditor key={f.id} field={f} onPatch={(patch) => p.patch(f.id, patch)} onRemove={() => p.remove(f.id)} />
        ))}
        <button type="button" onClick={p.addAddon} className="flex items-center gap-1 text-xs font-medium text-foreground underline">
          <Plus className="h-3 w-3" />{t("servicePriceAddAddon")}
        </button>
      </div>
      <button type="button" disabled={!p.dirty || p.busy} onClick={() => void onSave()}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {p.busy ? t("sending") : t("save")}
      </button>
    </div>
  );
}
