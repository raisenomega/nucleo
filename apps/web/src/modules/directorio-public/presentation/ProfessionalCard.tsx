import { Star, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, tierLabel, sourceLabel, type DirLang } from "@directorio-public/data/copy";
import { DIR_AVAIL_COPY } from "@directorio-public/data/directorio-availability.copy";

const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
const DOT: Record<string, string> = { disponible: "bg-emerald-500", ocupado: "bg-amber-500", no_disponible: "bg-muted-foreground" };

// DIR-2 · Card del profesional en el grid. DIR-R28b · tarjeta de presentación: eyebrow de plan + avatar con anillo
// dorado, disponibilidad, nº de licencia y bio corta. Badge de procedencia (LEY) + tier + rating + servicios.
export function ProfessionalCard({ lang, p, onView, onContact }: {
  lang: DirLang; p: PublicProfessional; onView: (p: PublicProfessional) => void; onContact?: (p: PublicProfessional) => void;
}) {
  const c = DIR_COPY[lang];
  const availLabel = p.availabilityStatus ? DIR_AVAIL_COPY[lang].status[p.availabilityStatus] : "";
  return (
    <div className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      {p.reviewsCount > 0 && (
        <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1">
          <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
          <span className="text-sm font-bold leading-none text-foreground">{p.ratingAvg.toFixed(1)}</span>
          <span className="text-[10px] text-muted-foreground">({p.reviewsCount})</span>
        </div>
      )}
      <div className="flex items-start gap-3">
        {p.avatarUrl
          ? <img src={p.avatarUrl} alt={p.displayName} className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-primary/30" />
          : <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary ring-1 ring-primary/30" aria-hidden="true">{initials(p.displayName)}</div>}
        <div className={`min-w-0 flex-1 ${p.reviewsCount > 0 ? "pr-14" : ""}`}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">{tierLabel(lang, p.tier)}</p>
          <div className="flex items-center gap-1">
            <p className="truncate font-bold text-foreground">{p.displayName}</p>
            {p.licenseVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label={c.verified} />}
          </div>
          <p className="truncate text-sm text-muted-foreground">{p.specialty}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {availLabel &&<span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${DOT[p.availabilityStatus] ?? "bg-muted-foreground"}`} aria-hidden="true" />{availLabel}</span>}
        <span className="rounded-full border border-border px-2 py-0.5">{sourceLabel(lang, p.source)}</span>
      </div>
      {(p.coverageZone || p.yearsExperience != null || p.licenseNumber) && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.coverageZone || c.fAllLocations}</span>
          {p.yearsExperience != null && <span>· {p.yearsExperience} {c.yearsExp}</span>}
          {p.licenseNumber && <span className="inline-flex items-center gap-1">· <ShieldCheck className="h-3 w-3" />{p.licenseNumber}</span>}
        </p>
      )}
      {p.services.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {p.services.slice(0, 3).map((s) => <span key={s} className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">{s}</span>)}
          {p.services.length > 3 && <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">+{p.services.length - 3}</span>}
        </div>
      )}
      {p.bio && <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{p.bio}</p>}
      {p.rateDisplay && <span className="w-fit rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary">{p.rateDisplay}</span>}
      <div className="mt-auto flex gap-2 pt-1">
        <button type="button" onClick={() => onView(p)} className="flex-1 rounded-lg bg-primary px-3 py-2 text-center text-sm font-bold text-primary-foreground">{c.cardViewProfile}</button>
        {onContact
          ? <button type="button" onClick={() => onContact(p)} className="rounded-lg border border-border px-3 py-2 text-sm font-bold text-foreground hover:bg-secondary">{c.cardContact}</button>
          : <button type="button" disabled title={c.soon} className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground opacity-60">{c.cardContact}</button>}
      </div>
    </div>
  );
}
