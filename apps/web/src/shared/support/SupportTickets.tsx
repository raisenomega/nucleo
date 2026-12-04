import { Inbox } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Vista "Mis tickets" del Soporte: aquí llegan las respuestas. ESTRUCTURA solo (empty state);
// el hilo de conversación y el backend se cablean en una fase aparte.
export function SupportTickets() {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center">
      <Inbox className="h-8 w-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{t("supportNoTickets")}</p>
    </div>
  );
}
