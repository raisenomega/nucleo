import { Star, BadgeCheck, MapPin } from "lucide-react";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, tierLabel, sourceLabel, type DirLang } from "@directorio-public/data/copy";

const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

// DIR-2 · Card del profesional en el grid. Badge de procedencia (LEY) + tier + rating + servicios.
export function ProfessionalCard({ lang, p, onView, onContact }: {
  lang: DirLang; p: PublicProfessional; onView: (p: PublicProfessional) => void; onContact?: (p: PublicProfessional) => void;
}) {
  const c = DIR_COPY[lang];
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        {p.avatarUrl
          ? <img src={p.avatarUrl} alt={p.displayName} className="h-12 w-12 rounded-full object-cover" />
          : <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{initials(p.displayName)}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="truncate font-bold text-foreground">{p.displayName}</p>
            {p.licenseVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label={c.verified} />}
          </div>
          <p className="truncate text-sm text-muted-foreground">{p.specialty}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">{tierLabel(lang, p.tier)}</span>
        <span className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">{sourceLabel(lang, p.source)}</span>
        {p.reviewsCount > 0 && <span className="inline-flex items-center gap-1 text-muted-foreground"><Star className="h-3 w-3 fill-current text-amber-500" />{p.ratingAvg.toFixed(1)} ({p.reviewsCount})</span>}
      </div>
      {(p.coverageZone || p.yearsExperience != null) && (
        <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />{p.coverageZone || c.fAllLocations}{p.yearsExperience != null ? ` · ${p.yearsExperience} ${c.yearsExp}` : ""}
        </p>
      )}
      {p.services.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {p.services.slice(0, 3).map((s) => <span key={s} className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">{s}</span>)}
        </div>
      )}
      {p.rateDisplay && <p className="text-sm font-semibold text-foreground">{p.rateDisplay}</p>}
      <div className="mt-auto flex gap-2 pt-1">
        <button type="button" onClick={() => onView(p)} className="flex-1 rounded-lg bg-primary px-3 py-2 text-center text-sm font-bold text-primary-foreground">{c.cardViewProfile}</button>
        {onContact
          ? <button type="button" onClick={() => onContact(p)} className="rounded-lg border border-border px-3 py-2 text-sm font-bold text-foreground hover:bg-secondary">{c.cardContact}</button>
          : <button type="button" disabled title={c.soon} className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground opacity-60">{c.cardContact}</button>}
      </div>
    </div>
  );
}
