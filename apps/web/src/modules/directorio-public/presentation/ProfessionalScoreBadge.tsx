import { useState } from "react";
import { Star } from "lucide-react";
import type { DirProfileLang } from "@directorio-public/data/directorio-profile.copy";
import { ProfessionalReviewsModal } from "./ProfessionalReviewsModal";

// DIR-R34 · Chip de score clickeable (arriba-derecha de ficha y card) → abre el modal de reseñas con identidad.
export function ProfessionalScoreBadge({ lang, slug, name, ratingAvg, reviewsCount, size = "md" }: {
  lang: DirProfileLang; slug: string; name: string; ratingAvg: number; reviewsCount: number; size?: "md" | "sm";
}) {
  const [open, setOpen] = useState(false);
  if (reviewsCount <= 0) return null;
  const pad = size === "md" ? "px-3 py-1" : "px-2.5 py-1";
  const num = size === "md" ? "text-base" : "text-sm";
  const star = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const cnt = size === "md" ? "text-[11px]" : "text-[10px]";
  return (
    <>
      <button type="button" onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        className={`inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 ${pad} transition hover:bg-primary/20`}>
        <Star className={`${star} fill-current text-amber-500`} />
        <span className={`${num} font-bold leading-none text-foreground`}>{ratingAvg.toFixed(1)}</span>
        <span className={`${cnt} text-muted-foreground`}>({reviewsCount})</span>
      </button>
      {open && (
        <ProfessionalReviewsModal lang={lang} slug={slug} name={name} ratingAvg={ratingAvg} reviewsCount={reviewsCount}
          onClose={() => setOpen(false)} />
      )}
    </>
  );
}
