import { useI18n } from "@shared/i18n";
import { useMyUsageMonth } from "@admin/application/useMyUsageMonth.hook";

// Consumo del mes corriente (interacciones) = actividad financiera real por el uso de la plataforma.
// "—" si aún no hay dato (RPC sin aplicar). El tope/overage llega con el plan persistido + Stripe.
export function UsageMonthStat() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { calls, loading } = useMyUsageMonth();
  const value = loading ? "…" : calls === null ? "—" : calls.toLocaleString(en ? "en-US" : "es-PR");
  return (
    <div className="mt-6 flex items-center justify-between rounded-2xl bg-neutral-50 px-5 py-4 ring-1 ring-neutral-200">
      <div>
        <p className="text-sm font-bold text-neutral-900">{en ? "Interactions this month" : "Interacciones este mes"}</p>
        <p className="text-xs text-neutral-500">{en ? "Your platform usage in the current month." : "Tu uso de la plataforma en el mes corriente."}</p>
      </div>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
    </div>
  );
}
