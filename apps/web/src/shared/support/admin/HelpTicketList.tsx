import { useI18n } from "@shared/i18n";
import { statusDot } from "@shared/support/support-ui";
import { HelpDot } from "@shared/support/HelpDot";
import type { AdminTicketRow } from "@shared/support/admin-list-help";
import type { TranslationKey } from "@shared/i18n/translations.keys";

const KIND: Record<string, TranslationKey> = { bug: "supportBug", question: "supportQuestion", idea: "supportIdea" };
const STATUS: Record<string, TranslationKey> = { open: "hcStatusOpen", answered: "hcStatusAnswered", closed: "hcStatusClosed" };

// Centro de la consola: timeline de los tickets del tenant seleccionado. Clic -> abre el hilo.
export function HelpTicketList({ rows, onOpen }: { rows: AdminTicketRow[]; onOpen: (id: string) => void }) {
  const { t, locale } = useI18n();
  return (
    <div className="flex flex-col gap-2 overflow-y-auto">
      {rows.map((r) => (
        <button key={r.id} type="button" onClick={() => onOpen(r.id)}
          className="rounded-lg border border-border bg-background px-3 py-2 text-left hover:bg-secondary">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-accent"><HelpDot cls={statusDot(r.status, { admin: true })} />{t(KIND[r.kind] ?? "supportQuestion")}</span>
            <span className="text-xs text-muted-foreground">{t(STATUS[r.status] ?? "hcStatusOpen")} · {new Date(r.created_at).toLocaleDateString(locale)}</span>
          </div>
          {r.subject ? <p className="mt-0.5 truncate text-sm text-foreground">{r.subject}</p> : null}
        </button>
      ))}
    </div>
  );
}
