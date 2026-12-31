// DIR-R15 · Una propuesta en "Mis solicitudes": foto(iniciales)+nombre del pro a la izquierda,
// título de la solicitud al extremo derecho; mensaje, días/precio, botones Aceptar/Rechazar/Responder, aviso de mensajes y el hilo inline.
import { useEffect, useState } from "react";
import { acceptProposal, declineProposal } from "@shared/directorio/directorio.deals.repository";
import { unreadProposalMessages } from "@shared/directorio/proposal-thread.repository";
import type { TenantProposal, TenantRequest } from "@shared/directorio/professional.types";
import type { DirTenantCopy, DirTenantLang } from "@directorio-public/data/directorio-tenant.copy";
import { ProposalThread } from "./ProposalThread";
import { TenantQuoteBlock } from "./TenantQuoteBlock";

const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";

export function TenantProposalItem({ p, c, lang, request, onChanged }: { p: TenantProposal; c: DirTenantCopy; lang: DirTenantLang; request: TenantRequest; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState(false);
  const [unread, setUnread] = useState(0);
  useEffect(() => { void unreadProposalMessages(p.id).then(setUnread); }, [p.id]);
  const act = async (fn: (id: string) => Promise<string | null>) => {
    setBusy(true); const e = await fn(p.id); setBusy(false); if (!e) onChanged();
  };
  const toggleChat = () => { setChat((v) => !v); setUnread(0); };
  const open = p.status !== "accepted" && p.status !== "declined";
  return (
    <li className="rounded-lg bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {p.avatarUrl
            ? <img src={p.avatarUrl} alt={p.professionalName} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            : <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{initials(p.professionalName)}</div>}
          <span className="truncate text-sm font-bold text-foreground">{p.professionalName}</span>
        </div>
        <div className="min-w-0 shrink-0 text-right">
          <span className="block truncate font-display text-sm font-bold text-foreground">{request.serviceType}</span>
          <span className="block truncate text-xs text-muted-foreground">{request.detail}</span>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{p.scope}</p>
      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
        {p.estimatedDays != null ? <span>{p.estimatedDays} {c.days}</span> : null}
        {p.priceAmount != null ? <span className="font-bold text-foreground">${p.priceAmount}</span> : null}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {p.status === "accepted" ? <span className="text-xs font-bold text-foreground">{c.accepted}</span>
          : p.status === "declined" ? <span className="text-xs font-bold text-muted-foreground">{c.declined}</span>
          : null}
        {open ? <button type="button" disabled={busy} onClick={() => act(acceptProposal)} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{c.accept}</button> : null}
        {open ? <button type="button" disabled={busy} onClick={() => act(declineProposal)} className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50">{c.decline}</button> : null}
        <button type="button" onClick={toggleChat} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary">{c.chat}</button>
        {unread > 0 ? <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">{unread} {unread === 1 ? c.msgOne : c.msgMany}</span> : null}
      </div>
      <TenantQuoteBlock proposalId={p.id} proName={p.professionalName} proLogo={p.avatarUrl || null} lang={lang} c={c} onChanged={onChanged} />
      {chat ? <ProposalThread lang={lang} proposalId={p.id} counterpart={p.professionalName} /> : null}
    </li>
  );
}
