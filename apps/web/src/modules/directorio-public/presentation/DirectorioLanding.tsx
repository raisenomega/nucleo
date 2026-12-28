import { ArrowRight } from "lucide-react";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { dirIcon } from "@directorio-public/data/icons";
import type { DirectorioCategory, PublicProfessional } from "@shared/directorio/professional.types";

// Landing pública del subdominio directorio.nucleoraisen.com (DIR-1a). Presentacional: recibe los datos ya cargados.
export function DirectorioLanding({ lang, categories, professionals }: {
  lang: DirLang; categories: DirectorioCategory[]; professionals: PublicProfessional[];
}) {
  const c = DIR_COPY[lang];
  const es = lang === "es";
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl">{c.heroTitle}</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{c.heroSub}</p>
        <a href="/pro/register" className="inline-flex items-center gap-2 rounded-lg bg-primary px-7 py-3 font-bold text-primary-foreground">
          {c.join}<ArrowRight className="h-5 w-5" />
        </a>
        <p className="text-sm text-muted-foreground">{c.haveAccount} <a href="/pro/login" className="font-semibold text-foreground underline-offset-4 hover:underline">{c.login}</a></p>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-20">
        <h2 className="mb-6 text-center text-2xl font-bold">{c.catsTitle}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {categories.map((cat) => {
            const Icon = dirIcon(cat.icon);
            return (
              <div key={cat.key} className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 text-center">
                <Icon className="h-6 w-6 text-primary" />
                <span className="text-sm font-medium">{es ? cat.labelEs : cat.labelEn}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section id="unirse" className="mx-auto max-w-5xl px-6 pb-28">
        <h2 className="mb-6 text-center text-2xl font-bold">{c.prosTitle}</h2>
        {professionals.length === 0 ? (
          <p className="text-center text-muted-foreground">{c.prosEmpty}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {professionals.map((p) => (
              <div key={p.slug} className="rounded-xl border border-border bg-card p-5">
                <p className="font-bold">{p.displayName}</p>
                <p className="text-sm text-muted-foreground">{p.specialty}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
