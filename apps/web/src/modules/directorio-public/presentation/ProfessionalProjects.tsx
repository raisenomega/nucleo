import { Star } from "lucide-react";
import { DIR_PROJ_COPY } from "@directorio-public/data/directorio-projects.copy";
import type { DirLang } from "@directorio-public/data/copy";
import { useProfessionalProjects } from "./useProfessionalProjects.hook";

// DIR-R21 · Sección "Proyectos destacados" del perfil público (nombre + año + estrellas). Oculta si no hay.
export function ProfessionalProjects({ lang, slug }: { lang: DirLang; slug: string }) {
  const c = DIR_PROJ_COPY[lang];
  const rows = useProfessionalProjects(slug);
  if (!rows || rows.length === 0) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{c.title}</h2>
      <ul className="space-y-2">
        {rows.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 p-3">
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold text-foreground">{p.name}</span>
              {p.year != null ? <span className="text-xs text-muted-foreground">{p.year}</span> : null}
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, k) => <Star key={k} className={`h-3.5 w-3.5 ${k < p.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
