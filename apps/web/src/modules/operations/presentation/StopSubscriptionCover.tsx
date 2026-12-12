import { useEffect, useState } from "react";
import { Repeat } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { completeStopViaSubscription, listActiveStopSubscriptions } from "@operations/infrastructure/route-subscription.queries";
import type { RouteStop, StopSubOption } from "@operations/domain/route.types";

// R-Recon1: si el cliente de la parada tiene suscripción(es) activa(s), el empleado puede cerrar la
// visita como "cubierta por Stripe" (postea income con método "Suscripción (Stripe)"), sin cobrar en efectivo.
export function StopSubscriptionCover({ stop, disabled, onDone }: { stop: RouteStop; disabled: boolean; onDone: () => void }) {
  const { t } = useI18n();
  const [subs, setSubs] = useState<readonly StopSubOption[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let on = true;
    if (stop.phone) void listActiveStopSubscriptions(stop.phone).then((r) => { if (on) setSubs(r); });
    return () => { on = false; };
  }, [stop.phone]);
  if (subs.length === 0) return null;
  async function cover(subId: string) {
    setBusy(true);
    const r = await completeStopViaSubscription(stop.id, subId);
    setBusy(false);
    if (r.ok) onDone(); else window.alert(r.error);
  }
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <p className="flex items-center gap-2 text-sm font-bold text-foreground"><Repeat className="h-4 w-4" /> {t("stopCoverSub")}</p>
      {subs.map((s) => (
        <button key={s.id} type="button" disabled={disabled || busy} onClick={() => cover(s.id)}
          className="w-full rounded-lg bg-blue-600 p-3 text-center font-bold text-white disabled:opacity-50">{s.itemName}</button>
      ))}
    </div>
  );
}
