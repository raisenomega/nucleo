import { useEffect, useState } from "react";
import { listTenantProposals } from "@shared/directorio/directorio.deals.repository";
import type { TenantProposal, TenantRequest } from "@shared/directorio/professional.types";
import { DIR_ANALYTICS_COPY } from "@directorio-public/data/directorio-analytics.copy";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R35 · Detalle de "Propuestas recibidas": agrega las propuestas de todas las solicitudes/oportunidades
// (nombre del profesional que propuso + servicio + monto). Fetch por request_id con proposals_count > 0.
interface Flat { readonly p: TenantProposal; readonly service: string; }

export function TenantProposalsList({ reqs, opps, lang }: { reqs: TenantRequest[]; opps: TenantRequest[]; lang: DirLang }) {
  const c = DIR_ANALYTICS_COPY[lang];
  const [flat, setFlat] = useState<Flat[] | null>(null);
  useEffect(() => {
    const withProps = [...reqs, ...opps].filter((r) => r.proposalsCount > 0);
    if (withProps.length === 0) { setFlat([]); return; }
    let on = true;
    void Promise.all(withProps.map((r) =>
      listTenantProposals(r.id).then((ps) => ps.map((p) => ({ p, service: r.serviceType }))).catch(() => [] as Flat[])))
      .then((all) => { if (on) setFlat(all.flat()); });
    return () => { on = false; };
  }, [reqs, opps]);
  if (flat === null) return <p className="text-sm text-muted-foreground">{c.loadingDetail}</p>;
  if (flat.length === 0) return <p className="text-sm text-muted-foreground">{c.noRecords}</p>;
  return (
    <ul className="space-y-2">
      {flat.map(({ p, service }) => (
        <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 p-3">
          <span className="truncate font-bold text-foreground">{c.proposalFrom}: {p.professionalName}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{service}{p.priceAmount != null ? ` · $${p.priceAmount}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}
