// DIR-4a/R14 · Solicitud del tenant: la fila entera es clickeable para ver/ocultar las propuestas recibidas;
// cada propuesta (TenantProposalItem) muestra foto+nombre del pro y Aceptar/Rechazar/Contestar + aviso de mensajes.
import { useState } from "react";
import { listTenantProposals } from "@shared/directorio/directorio.deals.repository";
import type { TenantProposal, TenantRequest } from "@shared/directorio/professional.types";
import type { DirTenantCopy, DirTenantLang } from "@directorio-public/data/directorio-tenant.copy";
import { TenantProposalItem } from "./TenantProposalItem";

export function TenantRequestCard({ r, c, lang, onAccepted }: { r: TenantRequest; c: DirTenantCopy; lang: DirTenantLang; onAccepted: () => void }) {
  const [open, setOpen] = useState(false);
  const [props, setProps] = useState<TenantProposal[] | null>(null);
  const awarded = r.status === "awarded";
  const clickable = r.proposalsCount > 0 && !awarded;
  const toggle = async () => {
    if (!open && props === null) setProps(await listTenantProposals(r.id));
    setOpen((v) => !v);
  };
  const reloadProps = async () => { setProps(await listTenantProposals(r.id)); onAccepted(); };
  return (
    <li className="rounded-xl bg-secondary/50 p-4">
      <button type="button" onClick={clickable ? () => void toggle() : undefined} disabled={!clickable}
        className="flex w-full items-start justify-between gap-3 text-left disabled:cursor-default">
        <div className="min-w-0">
          <span className="font-display font-bold text-foreground">{r.serviceType}</span>
          <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
          {awarded ? <p className="mt-2 text-xs font-bold text-muted-foreground">{c.awarded}</p>
            : r.proposalsCount > 0 ? <span className="mt-2 inline-block text-sm font-bold text-foreground underline">{open ? c.hideProposals : c.viewProposals}</span> : null}
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">{r.proposalsCount} {c.proposals}</span>
      </button>
      {open && props ? (
        <ul className="mt-3 space-y-2 border-t border-border pt-3">
          {props.length === 0 ? <li className="text-sm text-muted-foreground">{c.noProposals}</li> : null}
          {props.map((p) => <TenantProposalItem key={p.id} p={p} c={c} lang={lang} onChanged={() => void reloadProps()} />)}
        </ul>
      ) : null}
    </li>
  );
}
