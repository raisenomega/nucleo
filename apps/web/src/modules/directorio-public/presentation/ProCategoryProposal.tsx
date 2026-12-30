import { Plus } from "lucide-react";
import { useProCategoryProposal } from "@directorio-public/presentation/useProCategoryProposal.hook";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

const fld = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";

// DIR-R23b · "¿Tu categoría no está? Propónela" — el pro envía una categoría que queda PENDIENTE hasta que el
// superadmin la apruebe (recién ahí entra a la taxonomía y es seleccionable). Muestra el estado de las suyas.
export function ProCategoryProposal({ c }: { c: ProPortalCopy }) {
  const { rows, label, setLabel, send, busy } = useProCategoryProposal();
  return (
    <div className="space-y-2 rounded-lg bg-secondary/40 p-3">
      <h3 className="text-sm font-bold text-foreground">{c.catProposeTitle}</h3>
      <p className="text-xs text-muted-foreground">{c.catProposeHint}</p>
      <div className="flex gap-2">
        <input value={label} onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void send(); } }} placeholder={c.catProposePh} className={fld} />
        <button type="button" disabled={busy} onClick={() => void send()} aria-label={c.catProposeTitle}
          className="shrink-0 rounded-lg bg-primary px-3 text-primary-foreground disabled:opacity-50"><Plus className="h-4 w-4" /></button>
      </div>
      {rows.length > 0 ? (
        <ul className="space-y-1">
          {rows.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="min-w-0 truncate text-foreground">{p.label}</span>
              <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-bold text-muted-foreground">{c.catStatus[p.status] ?? p.status}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
