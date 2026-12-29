import { Star } from "lucide-react";
import { DIR_PROFILE_COPY, type DirProfileLang } from "@directorio-public/data/directorio-profile.copy";
import { useProfessionalReviews } from "./useProfessionalReviews.hook";

// DIR-R12 · Lista de reseñas públicas del profesional (estrellas + comentario). Pública (anon) por slug.
export function ProfessionalReviews({ lang, slug }: { lang: DirProfileLang; slug: string }) {
  const c = DIR_PROFILE_COPY[lang];
  const rows = useProfessionalReviews(slug);
  if (rows === null) return <p className="mt-3 text-sm text-muted-foreground">{c.reviewsLoading}</p>;
  if (rows.length === 0) return <p className="mt-3 text-sm text-muted-foreground">{c.reviewsEmpty}</p>;
  return (
    <ul className="mt-3 space-y-2">
      {rows.map((r, i) => (
        <li key={`${r.createdAt}-${i}`} className="rounded-lg bg-secondary/50 p-3">
          <div className="flex items-center gap-0.5">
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
