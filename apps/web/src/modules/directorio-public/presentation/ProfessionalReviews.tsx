import { Star } from "lucide-react";
import { DIR_PROFILE_COPY, type DirProfileLang } from "@directorio-public/data/directorio-profile.copy";
import { useProfessionalReviews } from "./useProfessionalReviews.hook";

// DIR-R34 · Fecha + hora de la reseña (para saber qué tan reciente fue), localizada por idioma.
const fmtDateTime = (iso: string, lang: DirProfileLang): string => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleString(lang === "es" ? "es-PR" : "en-US",
    { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
};

// DIR-R12/R34 · Lista de reseñas públicas (identidad del reseñador + fecha/hora + estrellas + comentario). Anon por slug.
export function ProfessionalReviews({ lang, slug }: { lang: DirProfileLang; slug: string }) {
  const c = DIR_PROFILE_COPY[lang];
  const rows = useProfessionalReviews(slug);
  if (rows === null) return <p className="mt-3 text-sm text-muted-foreground">{c.reviewsLoading}</p>;
  if (rows.length === 0) return <p className="mt-3 text-sm text-muted-foreground">{c.reviewsEmpty}</p>;
  return (
    <ul className="mt-3 space-y-2">
      {rows.map((r, i) => (
        <li key={`${r.createdAt}-${i}`} className="rounded-lg bg-secondary/50 p-3">
          <div className="flex items-center gap-2">
            {r.reviewerLogo
              ? <img src={r.reviewerLogo} alt={r.reviewerName} className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-border" />
              : <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary" aria-hidden="true">{(r.reviewerName || "?").slice(0, 1).toUpperCase()}</div>}
            <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">{r.reviewerName || "—"}</span>
            <time dateTime={r.createdAt} className="shrink-0 text-[11px] text-muted-foreground">{fmtDateTime(r.createdAt, lang)}</time>
          </div>
          <div className="mt-1.5 flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, k) => (
              <Star key={k} className={`h-3.5 w-3.5 ${k < r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
            ))}
          </div>
          {r.comment ? <p className="mt-1 whitespace-pre-line text-sm text-foreground">{r.comment}</p> : null}
        </li>
      ))}
    </ul>
  );
}
