import { groupThreads, type Thread } from "@connectors/application/group-threads";
import type { InboxMsg } from "@connectors/application/useMailboxInbox.hook";

// C1d: fusiona recibidos (INBOX) + enviados en hilos ordenados por fecha (más nuevo primero).
// Solo deja los hilos con al menos un recibido (no muestra hilos solo-enviados en la bandeja).
const ts = (d?: string): number => { const n = Date.parse(d ?? ""); return Number.isNaN(n) ? 0 : n; };

export function inboxThreads(inbox: InboxMsg[], sent: InboxMsg[]): Thread[] {
  const all = [...inbox, ...sent].sort((a, b) => ts(b.date) - ts(a.date));
  return groupThreads(all).filter((t) => t.members.some((m) => !m.mine));
}
