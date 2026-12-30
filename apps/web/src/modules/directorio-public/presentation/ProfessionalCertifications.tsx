import { BadgeCheck, Award } from "lucide-react";
import { DIR_CERT_COPY } from "@directorio-public/data/directorio-certifications.copy";
import type { DirLang } from "@directorio-public/data/copy";
import { useProfessionalCertifications } from "./useProfessionalCertifications.hook";

// DIR-R22 · Sección "Certificaciones y licencias" del perfil público. Badge verificado solo si la moderación lo marcó. Oculta si no hay.
export function ProfessionalCertifications({ lang, slug }: { lang: DirLang; slug: string }) {
  const c = DIR_CERT_COPY[lang];
  const rows = useProfessionalCertifications(slug);
  if (!rows || rows.length === 0) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{c.title}</h2>
      <ul className="space-y-2">
        {rows.map((x) => (
          <li key={x.id} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 p-3">
            <div className="flex min-w-0 items-center gap-2">
              <Award className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-foreground">{x.name}</span>
                {x.issuer ? <span className="block truncate text-xs text-muted-foreground">{x.issuer}</span> : null}
              </div>
            </div>
            {x.verified ? <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary"><BadgeCheck className="h-4 w-4" />{c.verified}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
