// DIR-4a/R15 · Solicitud del tenant: las propuestas recibidas se muestran directas (sin clic);
// cada propuesta (TenantProposalItem) encabeza con foto+nombre del pro y lleva el título de la solicitud al extremo derecho.
import { useEffect, useState } from "react";
import { listTenantProposals } from "@shared/directorio/directorio.deals.repository";
import type { TenantProposal, TenantRequest } from "@shared/directorio/professional.types";
import type { DirTenantCopy, DirTenantLang } from "@directorio-public/data/directorio-tenant.copy";
import { TenantProposalItem } from "./TenantProposalItem";

export function TenantRequestCard({ r, c, lang, onAccepted }: { r: TenantRequest; c: DirTenantCopy; lang: DirTenantLang; onAccepted: () => void }) {
  const [props, setProps] = useState<TenantProposal[] | null>(null);
  const awarded = r.status === "awarded";
  const live = r.proposalsCount > 0 && !awarded;
  useEffect(() => { if (live) void listTenantProposals(r.id).then(setProps); }, [r.id, live]);
  const reloadProps = async () => { setProps(await listTenantProposals(r.id)); onAccepted(); };
  if (!live) {
    return (
      <li className="flex items-start justify-between gap-3 rounded-xl bg-secondary/50 p-4">
        <div className="min-w-0">
          <span className="font-display font-bold text-foreground">{r.serviceType}</span>
          <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
          {awarded ? <p className="mt-2 text-xs font-bold text-muted-foreground">{c.awarded}</p> : null}
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">{r.proposalsCount} {c.proposals}</span>
      </li>
    );
  }
  return (
    <li className="space-y-2">
      {props === null ? <p className="px-1 text-sm text-muted-foreground">{c.loading}</p>
        : props.map((p) => <TenantProposalItem key={p.id} p={p} c={c} lang={lang} request={r} onChanged={() => void reloadProps()} />)}
    </li>
  );
}
