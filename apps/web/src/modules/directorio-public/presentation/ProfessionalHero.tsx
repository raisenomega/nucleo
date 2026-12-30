import { Star, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, tierLabel, sourceLabel, type DirLang } from "@directorio-public/data/copy";
import { DIR_AVAIL_COPY } from "@directorio-public/data/directorio-availability.copy";
import { DIR_PROFILE_COPY } from "@directorio-public/data/directorio-profile.copy";

// DIR-R28a · Encabezado del perfil como tarjeta virtual de presentación (vCard premium estilo raisen.dev):
// avatar con anillo dorado + glow, eyebrow de plan, nombre display, meta (rating/disponibilidad/zona/licencia).
const DOT: Record<string, string> = { disponible: "bg-emerald-500", ocupado: "bg-amber-500", no_disponible: "bg-muted-foreground" };

export function ProfessionalHero({ lang, p }: { lang: DirLang; p: PublicProfessional }) {
  const c = DIR_COPY[lang];
  const pc = DIR_PROFILE_COPY[lang];
  const availLabel = p.availabilityStatus ? DIR_AVAIL_COPY[lang].status[p.availabilityStatus] : "";
  return (
    <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-card p-6 shadow-[0_0_60px_-18px_hsl(var(--primary)/0.35)] sm:p-7">
      <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
      {p.reviewsCount > 0 && (
        <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1">
          <Star className="h-4 w-4 fill-current text-amber-500" />
          <span className="text-base font-bold leading-none text-foreground">{p.ratingAvg.toFixed(1)}</span>
          <span className="text-[11px] text-muted-foreground">({p.reviewsCount})</span>
        </div>
      )}
      <div className="relative flex items-start gap-4">
        {p.avatarUrl
          ? <img src={p.avatarUrl} alt={p.displayName} className="h-24 w-24 shrink-0 rounded-2xl object-cover ring-2 ring-primary/40" />
          : <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl font-bold text-primary ring-2 ring-primary/40" aria-hidden="true">{p.displayName.slice(0, 1).toUpperCase()}</div>}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">{tierLabel(lang, p.tier)}</p>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="truncate font-display text-3xl font-bold leading-tight text-foreground">{p.displayName}</h1>
            {p.licenseVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-primary" aria-label={c.verified} />}
          </div>
          {p.specialty && <p className="mt-0.5 text-sm text-muted-foreground">{p.specialty}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
            {availLabel &&<span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${DOT[p.availabilityStatus] ?? "bg-muted-foreground"}`} aria-hidden="true" />{availLabel}</span>}
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{p.coverageZone || c.fAllLocations}</span>
            {p.yearsExperience != null && <span>{p.yearsExperience} {c.yearsExp}</span>}
            {p.licenseNumber && <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />{pc.heroLicense} {p.licenseNumber}</span>}
          </div>
          {p.availabilityNote && <p className="mt-2 text-xs italic text-muted-foreground">{p.availabilityNote}</p>}
          {p.availabilityHours.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {p.availabilityHours.map((h) => <span key={h} className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">{DIR_AVAIL_COPY[lang].hours[h] ?? h}</span>)}
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {p.rateDisplay && <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold text-primary">{p.rateDisplay}</span>}
            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">{sourceLabel(lang, p.source)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
