import { useState } from "react";
import { Truck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/BrandProvider";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";

// Toggle de fulfillment (solo CEO). ON = cotización → orden de venta → conduce → factura.
// OFF = aceptar la cotización genera la factura directa (la factura descuenta stock al pagarse).
export function FulfillmentToggleCard() {
  const { t } = useI18n();
  const brand = useBrand();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  async function toggle(next: boolean) {
    if (next === brand.fulfillmentEnabled || saving) return;
    setSaving(true);
    const { error } = await supabase.rpc("set_fulfillment_enabled", { p_enabled: next });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    brand.reload();
    toast.success(t("saved"));
  }
  return (
    <div className="max-w-md space-y-3 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-bold text-foreground"><Truck className="h-4 w-4" /><span>{t("fulfillmentTitle")} <span className="font-normal text-muted-foreground">(Fulfillment)</span></span></div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={brand.fulfillmentEnabled} disabled={saving} onChange={(e) => void toggle(e.target.checked)} />
        {brand.fulfillmentEnabled ? t("fulfillmentOnLabel") : t("fulfillmentOffLabel")}
      </label>
      <p className="text-xs text-muted-foreground">{t("fulfillmentHint")}</p>
    </div>
  );
}
