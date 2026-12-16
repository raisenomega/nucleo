import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SupportWrite } from "@shared/support/SupportWrite";
import { SupportTickets } from "@shared/support/SupportTickets";
import { SupportHostHeader } from "@shared/support/SupportHostHeader";
import { SophiaChat } from "@shared/support/SophiaChat";
import { getAutonomous } from "@shared/support/support-autonomous";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { planRevelaNav } from "@admin/domain/plan-modules";

// Drawer del Centro de Ayuda. UN modo a la vez (etiqueta clara, nunca se mezclan):
// autónomo → chat de Sophia · humano → flujo de tickets (Escribir / Ver respuestas). Fail-safe: humano.
export function SupportDrawer({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { plan } = useModuleAccess();
  const sophiaOk = planRevelaNav("sophia", plan); // Starter: sin Sophia (IA), solo Centro de Ayuda manual.
  const [tab, setTab] = useState<"write" | "tickets">("write");
  const [autoRaw, setAutoRaw] = useState<boolean | null>(null);
  useEffect(() => { void getAutonomous().then(setAutoRaw); }, []);
  const auto = sophiaOk ? autoRaw : false;
  const tabCls = (on: boolean) =>
    `flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`;
  return (
    <div data-support-ignore="1" className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label={t("close")} onClick={onClose} className="flex-1 bg-black/30" />
      <aside className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-card p-4 shadow-xl">
        <div className="flex items-center justify-end">
          <button type="button" aria-label={t("close")} onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        {sophiaOk && <SupportHostHeader />}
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
