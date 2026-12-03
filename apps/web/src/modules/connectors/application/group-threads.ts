import type { InboxMsg } from "@connectors/application/useMailboxInbox.hook";

// Agrupa mensajes en conversaciones (estilo Gmail) por el grafo Message-ID <-> References/In-Reply-To,
// con union-find. `msgs` viene del más reciente al más viejo; el root de cada hilo es el más reciente.
export type Thread = { root: InboxMsg; count: number; members: InboxMsg[] };

const ids = (s?: string): string[] => (s ?? "").match(/<[^>]+>/g) ?? [];
const key = (m: InboxMsg, i: number): string => ids(m.messageId)[0] ?? `uid:${m.uid || i}`;

export function groupThreads(msgs: InboxMsg[]): Thread[] {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (parent.get(r) && parent.get(r) !== r) r = parent.get(r)!;
    let c = x; while (parent.get(c) && parent.get(c) !== r) { const n = parent.get(c)!; parent.set(c, r); c = n; }
    return r;
  };
  const touch = (k: string) => { if (!parent.has(k)) parent.set(k, k); };
  const union = (a: string, b: string) => { touch(a); touch(b); const ra = find(a), rb = find(b); if (ra !== rb) parent.set(ra, rb); };

  msgs.forEach((m, i) => {
    const k = key(m, i); touch(k);
    for (const ref of [...ids(m.references), ...ids(m.inReplyTo)]) union(k, ref);
  });

  const groups = new Map<string, InboxMsg[]>();
  msgs.forEach((m, i) => { const root = find(key(m, i)); const arr = groups.get(root) ?? []; if (!groups.has(root)) groups.set(root, arr); arr.push(m); });

  const seen = new Set<string>(); const out: Thread[] = [];
  msgs.forEach((m, i) => {
    const root = find(key(m, i)); if (seen.has(root)) return; seen.add(root);
    const members = groups.get(root)!; out.push({ root: members[0]!, count: members.length, members });
  });
  return out;
}
