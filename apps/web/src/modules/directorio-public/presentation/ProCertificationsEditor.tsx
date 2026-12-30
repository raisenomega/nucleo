import { Trash2, BadgeCheck } from "lucide-react";
import { useProCertifications } from "@directorio-public/presentation/useProCertifications.hook";
import { DIR_CERT_COPY } from "@directorio-public/data/directorio-certifications.copy";
import type { DirLang } from "@directorio-public/data/copy";

const fld = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";
const lbl = "text-xs font-bold text-muted-foreground";

// DIR-R22 · Editor de certificaciones/licencias del pro: lista con baja + alta (nombre/emisor). `verified` lo fija la moderación.
export function ProCertificationsEditor({ lang }: { lang: DirLang }) {
  const c = DIR_CERT_COPY[lang];
  const { rows, name, issuer, setName, setIssuer, add, del, busy } = useProCertifications();
  return (
    <div className="space-y-2 rounded-lg bg-secondary/40 p-3">
      <h3 className="text-sm font-bold text-foreground">{c.title}</h3>
      {rows.length === 0 ? <p className="text-xs text-muted-foreground">{c.empty}</p> : null}
      <ul className="space-y-1">
        {rows.map((x) => (
          <li key={x.id} className="flex items-center justify-between gap-2 rounded bg-background px-2 py-1 text-sm">
            <span className="flex min-w-0 items-center gap-1 text-foreground">
              {x.verified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" /> : null}
              <span className="truncate">{x.name}{x.issuer ? ` · ${x.issuer}` : ""}</span>
            </span>
            <button type="button" onClick={() => void del(x.id)} aria-label={c.del} className="shrink-0 text-destructive"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <label className="block space-y-1"><span className={lbl}>{c.name}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.namePh} className={fld} /></label>
      <label className="block space-y-1"><span className={lbl}>{c.issuer}</span>
        <input value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder={c.issuerPh} className={fld} /></label>
      <button type="button" disabled={busy} onClick={() => void add()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{c.add}</button>
    </div>
  );
}
