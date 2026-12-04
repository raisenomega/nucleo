import { useEffect, useState } from "react";
import { Inbox, Loader2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { listSupportTickets, type SupportTicketRow } from "@shared/support/list-support-tickets";
import type { TranslationKey } from "@shared/i18n/translations.keys";

const KIND_LABEL: Record<string, TranslationKey> = { bug: "supportBug", question: "supportQuestion", idea: "supportIdea" };

// Vista "Mis tickets": lista real (RPC definer, solo los del propio usuario). El hilo de respuesta del
// agente anfitrión se cablea en una fase aparte.
export function SupportTickets() {
  const { t, locale } = useI18n();
  const [rows, setRows] = useState<SupportTicketRow[] | null>(null);
  useEffect(() => { void listSupportTickets().then(setRows); }, []);
  if (rows === null) {
    return <div className="flex flex-1 items-center justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }
  if (rows.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center">
        <Inbox className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t("supportNoTickets")}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2 overflow-y-auto">
      {rows.map((r) => (
        <div key={r.id} className="rounded-lg border border-border bg-background px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-accent">{t(KIND_LABEL[r.kind] ?? "supportQuestion")}</span>
            <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString(locale)}</span>
          </div>
          {r.subject ? <p className="mt-0.5 truncate text-sm text-foreground">{r.subject}</p> : null}
        </div>
      ))}
    </div>
  );
}
