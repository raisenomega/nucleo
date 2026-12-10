import { useState } from "react";
import { CalendarDays, Check, CircleCheck, Pencil, Trash2, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { PracticeSession } from "@web-agent/domain/web-agent-practice.types";

type Props = { items: PracticeSession[]; onRename: (id: string, title: string) => void; onDelete: (id: string) => void };

// Filas de conversaciones guardadas (T.3): fecha + ícono "guardado" + editar título + eliminar.
export function PracticeSavedRows({ items, onRename, onDelete }: Props) {
  const { t, locale } = useI18n();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const start = (s: PracticeSession) => { setEditing(s.id); setDraft(s.title ?? ""); };
  const commit = () => { if (editing) onRename(editing, draft.trim()); setEditing(null); };
  if (items.length === 0) return <p className="text-xs text-muted-foreground">{t("supAgentPracticeNoneSaved")}</p>;
  return (
    <ul className="space-y-2">
      {items.map((s) => (
        <li key={s.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
          <CircleCheck className="h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            {editing === s.id ? (
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") commit(); }}
                className="w-full rounded border border-border bg-card px-2 py-1 text-xs" />
            ) : (
              <p className="truncate text-sm font-semibold text-foreground">{s.title || t("supAgentPractice")}</p>
            )}
            {(s.clientType || s.toneName) && (
              <span className="mt-0.5 inline-block max-w-full truncate rounded-full bg-primary/10 px-2 py-0.5 align-middle text-[0.6rem] font-semibold text-primary">{[s.clientType, s.toneName].filter(Boolean).join(" · ")}</span>
            )}
            <p className="flex items-center gap-1 text-[0.65rem] text-muted-foreground">
              <CalendarDays className="h-3 w-3" />{s.createdAt ? new Date(s.createdAt).toLocaleString(locale) : ""}
              <span className="ml-1">· {s.transcript.length} {t("supAgentPracticeTurns")}</span>
            </p>
          </div>
          {editing === s.id ? (
            <><button type="button" onClick={commit} aria-label={t("saveBtn")} className="rounded p-1 text-primary"><Check className="h-4 w-4" /></button>
              <button type="button" onClick={() => setEditing(null)} aria-label={t("cancelBtn")} className="rounded p-1 text-muted-foreground"><X className="h-4 w-4" /></button></>
          ) : (
            <><button type="button" onClick={() => start(s)} aria-label={t("supAgentInstrEdit")} className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => onDelete(s.id)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button></>
          )}
        </li>
      ))}
    </ul>
  );
}
