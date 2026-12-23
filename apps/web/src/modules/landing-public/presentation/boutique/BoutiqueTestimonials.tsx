import { useI18n } from "@shared/i18n";
import type { HomeTestimonial } from "@landing-public/domain/landing-home.types";

const PLATE = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.14)), hsl(var(--lp-surface))";

// Testimonios Boutique (ADN normarchitects "Our Happy Customers"): grid de reseñas reales del tenant con avatar
// redondo + nombre/título. Sin avatar → placa opaca. Se oculta si no hay testimonios.
export function BoutiqueTestimonials({ items }: { items: HomeTestimonial[] }) {
  const { t } = useI18n();
  if (!items.length) return null;
  return (
    <section className="border-t px-6 py-24 sm:px-10" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl font-bold uppercase tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpTestimonialsTitle")}</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {items.slice(0, 6).map((it, k) => (
            <figure key={k} className="flex flex-col gap-5">
              <blockquote className="text-lg leading-relaxed text-[color:hsl(var(--lp-fg))]">{it.content}</blockquote>
              <figcaption className="flex items-center gap-3">
                <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full" style={it.client_avatar_url ? undefined : { background: PLATE }}>
                  {it.client_avatar_url && <img src={it.client_avatar_url} alt={it.client_name} className="h-full w-full object-cover" />}
                </span>
                <span>
                  <span className="block text-sm font-bold text-[color:hsl(var(--lp-fg))]">{it.client_name}</span>
                  {it.client_title && <span className="block text-xs uppercase tracking-wider text-[color:hsl(var(--lp-muted))]">{it.client_title}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
