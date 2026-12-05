import { useState } from "react";
import { LifeBuoy, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SupportWrite } from "@shared/support/SupportWrite";
import { SupportTickets } from "@shared/support/SupportTickets";
import { SupportHostHeader } from "@shared/support/SupportHostHeader";

// Drawer de Soporte/Ayuda (anfitrión del tenant): panel lateral derecho con dos vistas —
// "Escribir" (chips + asunto + descripción) y "Mis tickets" (respuestas). ESTRUCTURA solo;
// el agente/backend que le da vida se cablea en una fase aparte.
export function SupportDrawer({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<"write" | "tickets">("write");
  const tabCls = (on: boolean) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`;
  return (
    <div data-support-ignore="1" className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label={t("close")} onClick={onClose} className="flex-1 bg-black/30" />
      <aside className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-card p-4 shadow-xl">
        <div className="flex items-start gap-2">
          <LifeBuoy className="h-6 w-6 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-foreground">{t("supportTitle")}</h2>
            <p className="text-sm text-muted-foreground">{t("supportSubtitle")}</p>
          </div>
          <button type="button" aria-label={t("close")} onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4"><SupportHostHeader /></div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => setTab("write")} className={tabCls(tab === "write")}>{t("supportWrite")}</button>
          <button type="button" onClick={() => setTab("tickets")} className={tabCls(tab === "tickets")}>{t("supportTickets")}</button>
        </div>
        <div className="mt-4 flex min-h-0 flex-1 flex-col">{tab === "write" ? <SupportWrite onSent={() => setTab("tickets")} /> : <SupportTickets />}</div>
      </aside>
    </div>
  );
}
