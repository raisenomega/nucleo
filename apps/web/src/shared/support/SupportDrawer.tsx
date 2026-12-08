import { useEffect, useState } from "react";
import { PartyPopper, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { SupportWrite } from "@shared/support/SupportWrite";
import { SupportTickets } from "@shared/support/SupportTickets";
import { SupportHostHeader } from "@shared/support/SupportHostHeader";
import { SophiaChat } from "@shared/support/SophiaChat";
import { getAutonomous } from "@shared/support/support-autonomous";

// Drawer del Centro de Ayuda. UN modo a la vez (etiqueta clara, nunca se mezclan):
// autónomo → chat de Sophia · humano → flujo de tickets (Escribir / Ver respuestas). Fail-safe: humano.
export function SupportDrawer({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const [tab, setTab] = useState<"write" | "tickets">("write");
  const [auto, setAuto] = useState<boolean | null>(null);
  useEffect(() => { void getAutonomous().then(setAuto); }, []);
  const tabCls = (on: boolean) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`;
  return (
    <div data-support-ignore="1" className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label={t("close")} onClick={onClose} className="flex-1 bg-black/30" />
      <aside className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-card p-4 shadow-xl">
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={() => { onClose(); void nav({ to: "/novedades" }); }}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary">
            <PartyPopper className="h-3.5 w-3.5 text-accent" /> {t("novedades")}
          </button>
          <button type="button" aria-label={t("close")} onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <SupportHostHeader />
        <p className="mt-2 text-xs font-medium text-accent">{t(auto ? "sophiaAttends" : "teamAttends")}</p>
        {auto ? <SophiaChat onClose={onClose} /> : (
          <>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setTab("write")} className={tabCls(tab === "write")}>{t("supportWrite")}</button>
              <button type="button" onClick={() => setTab("tickets")} className={tabCls(tab === "tickets")}>{t("supportTickets")}</button>
            </div>
            <div className="mt-4 flex min-h-0 flex-1 flex-col">{tab === "write" ? <SupportWrite onSent={() => setTab("tickets")} /> : <SupportTickets />}</div>
          </>
        )}
      </aside>
    </div>
  );
}
