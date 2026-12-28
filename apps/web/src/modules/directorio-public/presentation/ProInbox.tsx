import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

const WRAP = "mx-auto w-full max-w-2xl p-4 sm:p-8";
// Chip de urgencia por color de FONDO (regla: señales de solo-color vía bg-*, no border-color global).
const URG: Record<string, string> = { alta: "bg-destructive/15 text-destructive", normal: "bg-secondary", baja: "bg-secondary" };

// DIR-3b · Inbox del profesional: lista las solicitudes entrantes (solo lectura en esta rebanada).
export function ProInbox({ c }: { c: ProPortalCopy }) {
  const { rows, loading, err } = useProRequests();
  if (loading) return <div className={WRAP}><p className="text-sm text-muted-foreground">{c.loading}</p></div>;
  if (err) return <div className={WRAP}><p className="text-sm text-destructive">{err}</p></div>;
  return (
    <div className={WRAP}>
      <h1 className="font-display text-2xl font-bold">{c.inboxTitle}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{c.inboxSub}</p>
      {rows.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{c.inboxEmpty}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl bg-secondary/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold">{r.serviceType}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${URG[r.urgency] ?? "bg-secondary"}`}>{c.urg[r.urgency] ?? r.urgency}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
              <p className="mt-2 text-xs text-muted-foreground">{c.status[r.status] ?? r.status}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
