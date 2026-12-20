import { Star } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { HomeTestimonial } from "@landing-public/domain/landing-home.types";

// Testimonios modernos: cards de cita con rating en estrellas. Mismo dato que el Clásico.
export function ModernoTestimonials({ testimonials }: { testimonials: HomeTestimonial[] }) {
  const { t } = useI18n();
  if (testimonials.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <FadeInUp className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("navReviews")}</h2>
      </FadeInUp>
      <div className="grid gap-5 md:grid-cols-3">
        {testimonials.slice(0, 6).map((v, i) => (
          <FadeInUp key={`${v.client_name}-${i}`} delay={(i % 3) * 0.08}>
            <figure className="flex h-full flex-col rounded-3xl border border-[color:var(--glass-border)] bg-[color:hsl(var(--lp-surface-elevated))] p-6 shadow-[var(--shadow-md)]">
              {v.rating != null && (
                <div className="mb-3 flex gap-0.5" style={{ color: "hsl(var(--tenant-accent-hsl))" }} aria-label={`${v.rating}/5`}>
                  {Array.from({ length: Math.max(0, Math.min(5, v.rating)) }).map((_, s) => <Star key={s} className="h-4 w-4 fill-current" aria-hidden />)}
                </div>
              )}
              <blockquote className="flex-1 text-[color:hsl(var(--lp-fg))]">“{v.content}”</blockquote>
              <figcaption className="mt-4 text-sm font-bold text-[color:hsl(var(--lp-muted))]">{v.client_name}{v.client_title ? ` · ${v.client_title}` : ""}</figcaption>
            </figure>
          </FadeInUp>
        ))}
      </div>
    </section>
  );
}
