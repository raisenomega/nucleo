import { X, User, Calendar, Camera } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { HistoryStop } from "@operations/infrastructure/route-history.repository";

// R9 · Detalle 360 de una parada: cliente (link a ficha), empleado, servicio, pago, evidencia + ir al día de ruta.
export function RouteHistoryDetail({ stop, employeeName, paymentLabel, onClose, onViewDay }: {
  stop: HistoryStop; employeeName: string; paymentLabel: string; onClose: () => void; onViewDay: (date: string) => void;
}) {
  const { t } = useI18n();
  const row = (k: string, v: React.ReactNode) => v ? <div className="flex justify-between gap-4 py-1 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right font-medium text-foreground">{v}</span></div> : null;
  const evid = stop.evidenceBefore.length + stop.evidenceAfter.length;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">{stop.clientName || "—"}</h2>
            <p className="text-xs text-muted-foreground">{stop.serviceType || "—"} · {stop.routeDate}</p>
          </div>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>
        <div className="divide-y divide-border">
          {row(t("whoAttended"), employeeName || "—")}
          {row(t("serviceType"), stop.serviceType)}
          {row(t("status"), stop.status)}
          {row(t("amount"), stop.actualAmount != null ? formatCurrency(stop.actualAmount) : "—")}
          {row(t("paymentMethod"), paymentLabel)}
          {row(t("amountReceived"), stop.amountReceived != null ? formatCurrency(stop.amountReceived) : null)}
          {row(t("changeAmount"), stop.changeAmount ? formatCurrency(stop.changeAmount) : null)}
          {row(t("pPhone"), stop.phone)}
          {row(t("pAddress"), [stop.address, stop.city].filter(Boolean).join(", "))}
          {row(t("notes"), stop.notes)}
          {row(t("evidencePhotos"), evid ? <span className="inline-flex items-center gap-1"><Camera className="h-3.5 w-3.5" />{evid}</span> : null)}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {stop.customerId && <Link to="/customers" search={{ view: stop.customerId }} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><User className="h-4 w-4" />{t("cProfile")}</Link>}
          <button type="button" onClick={() => onViewDay(stop.routeDate)} className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground"><Calendar className="h-4 w-4" />{t("viewDayRoute")}</button>
        </div>
      </div>
    </div>
  );
}
