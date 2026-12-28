// DIR-4a · Solicitud del tenant: expande para ver propuestas y adjudicar (aceptar) una.
import { useState } from "react";
import { listTenantProposals, acceptProposal } from "@shared/directorio/directorio.deals.repository";
import type { TenantProposal, TenantRequest } from "@shared/directorio/professional.types";
import type { DirTenantCopy } from "@directorio-public/data/directorio-tenant.copy";

export function TenantRequestCard({ r, c, onAccepted }: { r: TenantRequest; c: DirTenantCopy; onAccepted: () => void }) {
  const [open, setOpen] = useState(false);
  const [props, setProps] = useState<TenantProposal[] | null>(null);
  const [busy, setBusy] = useState(false);
  const awarded = r.status === "awarded";
  const toggle = async () => {
    if (!open && props === null) setProps(await listTenantProposals(r.id));
    setOpen((v) => !v);
  };
  const accept = async (id: string) => {
    setBusy(true);
    const e = await acceptProposal(id);
    setBusy(false);
    if (!e) onAccepted();
  };
  return (
    <li className="rounded-xl bg-secondary/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display font-bold text-foreground">{r.serviceType}</span>
        <span className="text-xs text-muted-foreground">{r.proposalsCount} {c.proposals}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
      {awarded ? <p className="mt-2 text-xs font-bold text-muted-foreground">{c.awarded}</p>
        : r.proposalsCount > 0
          ? <button type="button" onClick={toggle} className="mt-2 text-sm font-bold text-foreground underline">{open ? c.hideProposals : c.viewProposals}</button>
          : null}
      {open && props ? (
        <ul className="mt-3 space-y-2 border-t border-border pt-3">
          {props.length === 0 ? <li className="text-sm text-muted-foreground">{c.noProposals}</li> : null}
          {props.map((p) => (
            <li key={p.id} className="rounded-lg bg-background p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground">{p.professionalName}</span>
                {p.priceAmount != null ? <span className="text-sm text-foreground">${p.priceAmount}</span> : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{p.scope}</p>
              {p.estimatedDays != null ? <p className="text-xs text-muted-foreground">{p.estimatedDays} {c.days}</p> : null}
              {p.status === "accepted"
                ? <p className="mt-1 text-xs font-bold text-foreground">{c.accepted}</p>
                : <button type="button" disabled={busy} onClick={() => accept(p.id)} className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{c.accept}</button>}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
