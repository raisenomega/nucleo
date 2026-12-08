import { useState } from "react";
import { PanelLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SUPPORT_HOST } from "@shared/support/support-host";
import { SophiaChat } from "@shared/support/SophiaChat";
import { NovedadesSidebar } from "@shared/support/novedades/NovedadesSidebar";
import { NOVEDAD_SESSIONS } from "@shared/support/novedades/novedades.sessions";

// Novedades: Sophia EXPANDIDA a página completa con el mismo layer que el Agent Center (COO/CFO) —
// sidebar izq (Sophia fija + próximas sesiones) + panel central. Puerta de entrada del Widget Hub.
export function NovedadesPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState("sophia");
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden">
      <NovedadesSidebar open={open} sessions={NOVEDAD_SESSIONS} selected={sel} onPick={setSel} />
      <div className="flex min-w-0 flex-1 flex-col bg-card">
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-3">
          <button type="button" onClick={() => setOpen((v) => !v)} title={t("agSidebar")} className="rounded p-1 text-muted-foreground hover:bg-secondary"><PanelLeft className="h-5 w-5" /></button>
          <img src={SUPPORT_HOST.photo} alt={SUPPORT_HOST.name} className="h-9 w-9 shrink-0 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-base font-bold text-foreground">{SUPPORT_HOST.name}</h2>
            <p className="truncate text-xs text-muted-foreground">{t("supportHostRole")}</p>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-3 pb-3">
          <SophiaChat onClose={() => {}} />
        </div>
      </div>
    </div>
  );
}
