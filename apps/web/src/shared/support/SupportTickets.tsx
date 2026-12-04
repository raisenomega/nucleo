import { useEffect, useState } from "react";
import { Inbox, Loader2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { listHelpRequests, type HelpRequestRow } from "@shared/support/list-help-requests";
import { markSeen } from "@shared/support/support-status";
import { statusDot } from "@shared/support/support-ui";
import { HelpDot } from "@shared/support/HelpDot";
import { HelpThread } from "@shared/support/HelpThread";
import type { TranslationKey } from "@shared/i18n/translations.keys";

const KIND_LABEL: Record<string, TranslationKey> = { bug: "supportBug", question: "supportQuestion", idea: "supportIdea" };

// Vista "Mis tickets": lista los del propio usuario; clic abre el hilo (ve respuestas del equipo y responde).
export function SupportTickets() {
  const { t, locale } = useI18n();
  const [rows, setRows] = useState<HelpRequestRow[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const load = () => void listHelpRequests().then(setRows);
  useEffect(load, []);
  const openThread = (id: string) => { void markSeen(id); setOpen(id); };
  if (open) return <HelpThread id={open} isAdmin={false} onChanged={load} onBack={() => setOpen(null)} />;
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
        <button key={r.id} type="button" onClick={() => openThread(r.id)}
          className="rounded-lg border border-border bg-background px-3 py-2 text-left hover:bg-secondary">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-accent"><HelpDot cls={statusDot(r.status, { unseen: r.unseen })} />{t(KIND_LABEL[r.kind] ?? "supportQuestion")}</span>
            <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString(locale)}</span>
          </div>
          {r.subject ? <p className="mt-0.5 truncate text-sm text-foreground">{r.subject}</p> : null}
        </button>
      ))}
    </div>
  );
}
