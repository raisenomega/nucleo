import { useState } from "react";
import { markRequestViewed } from "@shared/directorio/directorio.requests.repository";
import { ProposalForm } from "@directorio-public/presentation/ProposalForm";
import { ProProposalThread } from "@directorio-public/presentation/ProProposalThread";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { ProRequest } from "@shared/directorio/professional.types";

const URG: Record<string, string> = { alta: "bg-destructive/15 text-destructive", normal: "bg-secondary", baja: "bg-secondary" };

// DIR-3c · Tarjeta de una solicitud en el inbox. Si está abierta (new/viewed) deja responder con una propuesta
// (al abrir el form marca new→viewed); si ya tiene propuesta u otro estado, muestra el estado sin form.
export function ProRequestCard({ r, c, onDone }: { r: ProRequest; c: ProPortalCopy; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const canPropose = r.status === "new" || r.status === "viewed";
  const onRespond = () => { if (r.status === "new") void markRequestViewed(r.id); setOpen(true); };
  return (
    <li className="rounded-xl bg-secondary/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display font-bold">{r.serviceType}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${URG[r.urgency] ?? "bg-secondary"}`}>{c.urg[r.urgency] ?? r.urgency}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
      {r.contactPhone ? <p className="mt-1 text-xs text-muted-foreground">{c.propPhone}: {r.contactPhone}</p> : null}
      {canPropose ? (
        open ? (
          <ProposalForm requestId={r.id} c={c} onDone={onDone} />
        ) : (
          <button type="button" onClick={onRespond} className="mt-3 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">{c.propRespond}</button>
        )
      ) : (
        <div className="mt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground">{c.status[r.status] ?? r.status}</span>
            <button type="button" onClick={() => setChat((v) => !v)} className="rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary">{c.chat}</button>
          </div>
          {chat ? <ProProposalThread requestId={r.id} counterpart={c.threadClient} /> : null}
        </div>
      )}
    </li>
  );
}
