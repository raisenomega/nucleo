import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import { ProRequestCard } from "@directorio-public/presentation/ProRequestCard";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

const WRAP = "mx-auto w-full max-w-2xl p-4 sm:p-8";

// DIR-3b · Inbox del profesional: lista las solicitudes entrantes. DIR-3c · cada tarjeta permite responder.
export function ProInbox({ c }: { c: ProPortalCopy }) {
  const { rows, loading, err, reload } = useProRequests();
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
          {rows.map((r) => <ProRequestCard key={r.id} r={r} c={c} onDone={() => void reload()} />)}
        </ul>
      )}
    </div>
  );
}
