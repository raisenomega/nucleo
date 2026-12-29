import { useState } from "react";
import { createProposal } from "@shared/directorio/directorio.requests.repository";
import { validateProposal } from "@shared/directorio/proposal";
import type { ProposalInput } from "@shared/directorio/proposal";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

const FLD = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";
const num = (s: string): number | null => (s.trim() && !Number.isNaN(Number(s)) ? Number(s) : null);

// DIR-3c · Form de propuesta del profesional (alcance + tarifa + nota + días). Envía vía create_proposal por defecto.
// DIR-6b · send = override del envío (ej. apply_to_opportunity) para reusar el form en la bolsa de oportunidades.
export function ProposalForm({ requestId, c, onDone, send }: { requestId: string; c: ProPortalCopy; onDone: () => void; send?: (i: ProposalInput) => Promise<string | null> }) {
  const [f, setF] = useState({ scope: "", price: "", note: "", days: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!validateProposal({ scope: f.scope })) return setErr(c.propScopeShort);
    setBusy(true); setErr(null);
    const e = await (send ?? createProposal)({ requestId, scope: f.scope, priceAmount: num(f.price), priceNote: f.note.trim(), estimatedDays: num(f.days) });
    setBusy(false);
    if (e) return setErr(e);
    onDone();
  };
  return (
    <div className="mt-3 space-y-2 border-t border-border pt-3">
      <textarea value={f.scope} onChange={(e) => setF({ ...f, scope: e.target.value })} placeholder={c.propScope} rows={3} className={FLD} />
      <div className="flex gap-2">
        <input value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} inputMode="decimal" placeholder={c.propPrice} className={FLD} />
        <input value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} inputMode="numeric" placeholder={c.propDays} className={FLD} />
      </div>
      <input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder={c.propNote} className={FLD} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="button" onClick={submit} disabled={busy} className="w-full rounded-lg bg-primary p-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : c.propSend}</button>
    </div>
  );
}
