import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";

export type SchedulableSO = {
  id: string; order_number: string | null; customer_id: string | null;
  client_name: string; address: string | null; city: string | null; service: string | null; estimated: number | null;
};

// Picker de órdenes de venta pendientes (draft/confirmed sin parada). Al elegir una, el padre agrega una
// parada pre-cargada ligada a la orden → cierra el loop venta→ruta (R5b). No se muestra si no hay pendientes.
export function SalesOrderPicker({ onPick }: { onPick: (so: SchedulableSO) => void }) {
  const { t } = useI18n();
  const [sos, setSos] = useState<SchedulableSO[]>([]);
  useEffect(() => {
    void (async () => {
      const { data } = await supabase.rpc("get_schedulable_sales_orders");
      setSos((data as SchedulableSO[] | null) ?? []);
    })();
  }, []);
  if (!sos.length) return null;
  return (
    <select defaultValue="" aria-label={t("schedulePendingOrder")}
      onChange={(e) => {
        const so = sos.find((x) => x.id === e.target.value);
        if (!so) return;
        onPick(so);
        setSos((xs) => xs.filter((x) => x.id !== so.id));
        e.currentTarget.value = "";
      }}
      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-bold text-foreground sm:w-auto">
      <option value="">{t("schedulePendingOrder")}</option>
      {sos.map((so) => <option key={so.id} value={so.id}>{(so.order_number ?? "SO")} · {so.client_name}</option>)}
    </select>
  );
}
