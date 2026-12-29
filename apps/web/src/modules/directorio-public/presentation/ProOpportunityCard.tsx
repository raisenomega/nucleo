import { useState } from "react";
import { applyToOpportunity } from "@shared/directorio/directorio.pro-opportunities.repository";
import { ProposalForm } from "@directorio-public/presentation/ProposalForm";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { ProRequest } from "@shared/directorio/professional.types";

// DIR-6b · Tarjeta de una oportunidad abierta en el portal del pro: ver + Postular (reusa ProposalForm con
// send=apply_to_opportunity). Al postular, el reload la saca de la lista (ya no está disponible para este pro).
export function ProOpportunityCard({ r, c, onDone }: { r: ProRequest; c: ProPortalCopy; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const chip = r.urgency === "alta" ? "bg-destructive/15 text-destructive" : "bg-secondary";
  return (
    <li className="rounded-xl bg-secondary/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display font-bold">{r.serviceType}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${chip}`}>{c.urg[r.urgency] ?? r.urgency}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
      {open
        ? <ProposalForm requestId={r.id} c={c} onDone={onDone} send={applyToOpportunity} />
        : <button type="button" onClick={() => setOpen(true)} className="mt-3 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">{c.oppApply}</button>}
    </li>
  );
}
