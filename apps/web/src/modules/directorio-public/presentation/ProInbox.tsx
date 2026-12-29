import { useProRequests } from "@directorio-public/presentation/useProRequests.hook";
import { ProRequestCard } from "@directorio-public/presentation/ProRequestCard";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-3b · Inbox del profesional. DIR-R5 · embedded=true lo rinde sin wrapper centrado ni título (va inline en el
// panel del dashboard, extremo a extremo); embedded=false (default) es la página standalone /pro/solicitudes.
// DIR-R8-fix · only = filtra por status (ej. ["proposed"] para la sección Propuestas); emptyText = vacío propio.
export function ProInbox({ c, embedded = false, only, emptyText }: { c: ProPortalCopy; embedded?: boolean; only?: readonly string[]; emptyText?: string }) {
  const { rows: allRows, loading, err, reload } = useProRequests();
  const rows = only ? allRows.filter((r) => only.includes(r.status)) : allRows;
  const wrap = embedded ? "w-full" : "mx-auto w-full max-w-2xl p-4 sm:p-8";
  return (
    <div className={wrap}>
      {!embedded && (
        <>
          <h1 className="font-display text-2xl font-bold">{c.inboxTitle}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{c.inboxSub}</p>
        </>
      )}
      {loading ? (
        <p className="text-sm text-muted-foreground">{c.loading}</p>
      ) : err ? (
        <p className="text-sm text-destructive">{err}</p>
      ) : rows.length === 0 ? (
        <p className={`${embedded ? "" : "mt-8 "}text-sm text-muted-foreground`}>{emptyText ?? c.inboxEmpty}</p>
      ) : (
        <ul className={`${embedded ? "" : "mt-6 "}space-y-3`}>
          {rows.map((r) => <ProRequestCard key={r.id} r={r} c={c} onDone={() => void reload()} />)}
        </ul>
      )}
    </div>
  );
}
