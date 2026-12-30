import { Star, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, tierLabel, sourceLabel, type DirLang } from "@directorio-public/data/copy";
import { DIR_AVAIL_COPY } from "@directorio-public/data/directorio-availability.copy";
import { DIR_PROFILE_COPY } from "@directorio-public/data/directorio-profile.copy";

// DIR-R28a · Encabezado del perfil como tarjeta virtual de presentación (vCard premium estilo raisen.dev).
// DIR-R28c · Con retrato → foto a sangre completa + degradado al fondo; sin retrato → avatar con anillo dorado.
const DOT: Record<string, string> = { disponible: "bg-emerald-500", ocupado: "bg-amber-500", no_disponible: "bg-muted-foreground" };

export function ProfessionalHero({ lang, p }: { lang: DirLang; p: PublicProfessional }) {
  const c = DIR_COPY[lang];
  const pc = DIR_PROFILE_COPY[lang];
  const availLabel = p.availabilityStatus ? DIR_AVAIL_COPY[lang].status[p.availabilityStatus] : "";
  const photo = Boolean(p.avatarUrl);
  return (
    <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-card shadow-[0_0_60px_-18px_hsl(var(--primary)/0.35)]">
      {photo
        ? <><img src={p.avatarUrl} alt={p.displayName} className="absolute inset-0 h-full w-full object-cover object-top" /><div className="absolute inset-0 bg-gradient-to-t from-card via-card/85 to-card/5" aria-hidden="true" /></>
        : <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />}
      <div className={`relative flex gap-4 p-6 sm:p-7 ${photo ? "min-h-[360px] flex-col justify-end sm:min-h-[440px]" : "items-start"}`}>
        {!photo && <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl font-bold text-primary ring-2 ring-primary/40" aria-hidden="true">{p.displayName.slice(0, 1).toUpperCase()}</div>}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">{tierLabel(lang, p.tier)}</p>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="truncate font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">{p.displayName}</h1>
            {p.licenseVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-primary" aria-label={c.verified} />}
          </div>
          {p.specialty && <p className="mt-0.5 text-sm text-muted-foreground">{p.specialty}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
            {p.reviewsCount > 0 && <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-current text-amber-500" />{p.ratingAvg.toFixed(1)} ({p.reviewsCount} {c.reviewsWord})</span>}
            {availLabel && <span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${DOT[p.availabilityStatus] ?? "bg-muted-foreground"}`} aria-hidden="true" />{availLabel}</span>}
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{p.coverageZone || c.fAllLocations}</span>
            {p.yearsExperience != null && <span>{p.yearsExperience} {c.yearsExp}</span>}
            {p.licenseNumber && <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />{pc.heroLicense} {p.licenseNumber}</span>}
          </div>
          {p.availabilityNote && <p className="mt-2 text-xs italic text-muted-foreground">{p.availabilityNote}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {p.rateDisplay && <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold text-primary">{p.rateDisplay}</span>}
            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">{sourceLabel(lang, p.source)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
