import { useState } from "react";
import { markRequestViewed } from "@shared/directorio/directorio.requests.repository";
import { ProposalForm } from "@directorio-public/presentation/ProposalForm";
import { ProProposalRow } from "@directorio-public/presentation/ProProposalRow";
import { useProClient } from "@directorio-public/presentation/useProClient.hook";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { ProRequest } from "@shared/directorio/professional.types";

const URG: Record<string, string> = { alta: "bg-destructive/15 text-destructive", normal: "bg-secondary", baja: "bg-secondary" };
const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";

// DIR-3c/R16 · Tarjeta de una solicitud en el inbox del pro. Encabeza con foto(iniciales)+nombre del NEGOCIO (tenant)
// a la izquierda y el servicio a la derecha (espeja la fila del tenant). new/viewed → propuesta; propuesta enviada → hilo.
export function ProRequestCard({ r, c, onDone }: { r: ProRequest; c: ProPortalCopy; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const client = useProClient(r.id);
  const name = client?.name ?? c.threadClient;
  const canPropose = r.status === "new" || r.status === "viewed";
  const onRespond = () => { if (r.status === "new") void markRequestViewed(r.id); setOpen(true); };
  return (
    <li className="rounded-xl bg-secondary/50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {client?.logoUrl
            ? <img src={client.logoUrl} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
            : <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{initials(name)}</div>}
          <span className="truncate font-display font-bold text-foreground">{name}</span>
        </div>
        <div className="min-w-0 shrink-0 text-right">
          <span className="block truncate font-display text-sm font-bold text-foreground">{r.serviceType}</span>
          <span className="block truncate text-xs text-muted-foreground">{r.detail}</span>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${URG[r.urgency] ?? "bg-secondary"}`}>{c.urg[r.urgency] ?? r.urgency}</span>
        {r.contactPhone ? <span className="text-xs text-muted-foreground">{c.propPhone}: {r.contactPhone}</span> : null}
      </div>
      {canPropose ? (
        open ? <ProposalForm requestId={r.id} c={c} onDone={onDone} />
          : <button type="button" onClick={onRespond} className="mt-3 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">{c.propRespond}</button>
      ) : (
        <ProProposalRow requestId={r.id} counterpart={name} status={r.status} c={c} />
      )}
    </li>
  );
}
