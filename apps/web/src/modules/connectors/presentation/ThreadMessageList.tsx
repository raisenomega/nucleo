import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { QuotedBody } from "@connectors/presentation/QuotedBody";
import type { InboxMsg } from "@connectors/application/useMailboxInbox.hook";

// Secuencia del hilo (estilo Gmail E6): mensajes separados, orden cronológico, el más reciente abierto.
// Cada mensaje se pliega/despliega con clic; el cuerpo se carga perezoso al abrir.
export function ThreadMessageList({ members, fetchBody }: {
  members: InboxMsg[]; fetchBody: (uid: string) => Promise<string>;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const ordered = [...members].reverse(); // members viene del más nuevo al más viejo → cronológico
  const last = ordered[ordered.length - 1]?.uid ?? "";
  const [open, setOpen] = useState<Set<string>>(new Set([last]));
  const [bodies, setBodies] = useState<Record<string, string>>({});
  const toggle = async (uid: string) => {
    setOpen((s) => { const n = new Set(s); if (n.has(uid)) n.delete(uid); else n.add(uid); return n; });
    if (!open.has(uid) && bodies[uid] === undefined) {
      const txt = await fetchBody(uid);
      setBodies((b) => ({ ...b, [uid]: txt }));
    }
  };
  return (
    <div className="space-y-2">
      {ordered.map((m) => {
        const isOpen = open.has(m.uid); const body = bodies[m.uid];
        return (
          <div key={m.uid} className="overflow-hidden rounded-lg border border-border">
            <button type="button" onClick={() => void toggle(m.uid)} className="flex w-full items-center gap-2 bg-card px-3 py-2 text-left hover:bg-secondary">
              {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
              <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">{m.from || "—"}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{m.date?.slice(0, 16)}</span>
            </button>
            {isOpen && <div className="border-t border-border px-3 py-3">{body === undefined ? <span className="text-sm text-muted-foreground">…</span> : <QuotedBody body={body} />}</div>}
          </div>
        );
      })}
      {ordered.length > 1 && <p className="pt-1 text-center text-xs text-muted-foreground">{ordered.length} {es ? "mensajes en este hilo" : "messages in this thread"}</p>}
    </div>
  );
}
