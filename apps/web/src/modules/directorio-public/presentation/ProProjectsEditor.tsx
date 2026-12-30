import { Trash2 } from "lucide-react";
import { useProProjects } from "@directorio-public/presentation/useProProjects.hook";
import { DIR_PROJ_COPY } from "@directorio-public/data/directorio-projects.copy";
import type { DirLang } from "@directorio-public/data/copy";

const fld = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";
const lbl = "text-xs font-bold text-muted-foreground";

// DIR-R21 · Editor de proyectos destacados del pro: lista con baja + formulario de alta (nombre/año/estrellas).
export function ProProjectsEditor({ lang }: { lang: DirLang }) {
  const c = DIR_PROJ_COPY[lang];
  const { rows, name, year, rating, setName, setYear, setRating, add, del, busy } = useProProjects();
  return (
    <div className="space-y-2 rounded-lg bg-secondary/40 p-3">
      <h3 className="text-sm font-bold text-foreground">{c.title}</h3>
      {rows.length === 0 ? <p className="text-xs text-muted-foreground">{c.empty}</p> : null}
      <ul className="space-y-1">
        {rows.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-2 rounded bg-background px-2 py-1 text-sm">
            <span className="min-w-0 truncate text-foreground">{p.name}{p.year != null ? ` · ${p.year}` : ""} · {p.rating}/5</span>
            <button type="button" onClick={() => void del(p.id)} aria-label={c.del} className="shrink-0 text-destructive"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <label className="block space-y-1"><span className={lbl}>{c.name}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.namePh} className={fld} /></label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block space-y-1"><span className={lbl}>{c.year}</span>
          <input type="number" value={year ?? ""} placeholder={c.yearPh} onChange={(e) => setYear(e.target.value === "" ? null : Number(e.target.value))} className={fld} /></label>
        <label className="block space-y-1"><span className={lbl}>{c.rating}</span>
          <input type="number" min={1} max={5} value={rating} placeholder={c.ratingPh} onChange={(e) => setRating(Number(e.target.value))} className={fld} /></label>
      </div>
      <button type="button" disabled={busy} onClick={() => void add()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{c.add}</button>
    </div>
  );
}
