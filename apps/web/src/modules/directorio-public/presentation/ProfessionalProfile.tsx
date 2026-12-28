import { Link } from "@tanstack/react-router";
import { ArrowLeft, Star, BadgeCheck, MapPin } from "lucide-react";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, tierLabel, sourceLabel, type DirLang } from "@directorio-public/data/copy";

// DIR-2 · Perfil público del profesional. Procedencia (LEY) + tier + rating + servicios + bio. Contactar = DIR-3.
export function ProfessionalProfile({ lang, p }: { lang: DirLang; p: PublicProfessional | null }) {
  const c = DIR_COPY[lang];
  if (!p) return <main className="mx-auto max-w-2xl px-6 py-24 text-center text-muted-foreground">{c.profileNotFound}</main>;
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link to="/directorio" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{c.profileBack}</Link>
      <div className="flex items-start gap-4">
        {p.avatarUrl
          ? <img src={p.avatarUrl} alt={p.displayName} className="h-20 w-20 rounded-full object-cover" />
          : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">{p.displayName.slice(0, 1).toUpperCase()}</div>}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">{p.displayName}</h1>
            {p.licenseVerified && <BadgeCheck className="h-5 w-5 text-primary" aria-label={c.verified} />}
          </div>
          <p className="text-muted-foreground">{p.specialty}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">{tierLabel(lang, p.tier)}</span>
            <span className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">{sourceLabel(lang, p.source)}</span>
            {p.reviewsCount > 0 && <span className="inline-flex items-center gap-1 text-muted-foreground"><Star className="h-3 w-3 fill-current text-amber-500" />{p.ratingAvg.toFixed(1)} ({p.reviewsCount} {c.reviewsWord})</span>}
          </div>
        </div>
      </div>
      <p className="mt-4 inline-flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{p.coverageZone || c.fAllLocations}{p.yearsExperience != null ? ` · ${p.yearsExperience} ${c.yearsExp}` : ""}{p.rateDisplay ? ` · ${p.rateDisplay}` : ""}</p>
      {p.services.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{c.profileServices}</h2>
          <div className="flex flex-wrap gap-2">{p.services.map((s) => <span key={s} className="rounded-lg bg-muted px-3 py-1 text-sm text-foreground">{s}</span>)}</div>
        </section>
      )}
      {p.bio && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{c.profileAbout}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{p.bio}</p>
        </section>
      )}
      <button type="button" disabled title={c.soon} className="mt-8 w-full rounded-lg border border-border px-4 py-3 font-bold text-muted-foreground opacity-60">{c.cardContact}</button>
    </main>
  );
}
