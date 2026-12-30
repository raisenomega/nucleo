import { Star } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { DIR_PROFILE_COPY, type DirProfileLang } from "@directorio-public/data/directorio-profile.copy";
import { ProfessionalReviews } from "./ProfessionalReviews";

// DIR-R34 · Modal con todas las reseñas del profesional (identidad del reseñador: logo + nombre). Ficha y card.
export function ProfessionalReviewsModal({ lang, slug, name, ratingAvg, reviewsCount, onClose }: {
  lang: DirProfileLang; slug: string; name: string; ratingAvg: number; reviewsCount: number; onClose: () => void;
}) {
  const c = DIR_PROFILE_COPY[lang];
  const title = name ? `${c.reviewsModalTitle} · ${name}` : c.reviewsModalTitle;
  return (
    <CenteredModal title={title} onClose={onClose} closeLabel={c.reviewsClose} widthClass="max-w-xl"
      icon={<Star className="h-4 w-4 fill-current text-amber-500" />}>
      <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1">
        <Star className="h-4 w-4 fill-current text-amber-500" />
        <span className="text-base font-bold leading-none text-foreground">{ratingAvg.toFixed(1)}</span>
        <span className="text-[11px] text-muted-foreground">({reviewsCount})</span>
      </div>
      <ProfessionalReviews lang={lang} slug={slug} />
    </CenteredModal>
  );
}
