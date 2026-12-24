import { useNavigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import { categoryIcon } from "@landing-public/utils/category-icon";
import type { HomeCategory } from "@landing-public/domain/landing-home.types";

const GRAD = "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))";

// Categorías como sección propia del Moderno (hoy solo alimentan hero/carrusel). Grid de cards con foto (o
// gradiente del tenant) + icono + nombre; navega a /catalog?category={slug}. Mismo dato que el Clásico. Nace OFF.
export function ModernoCategories({ categories }: { categories: HomeCategory[] }) {
  const { t } = useI18n();
  const nav = useNavigate();
  if (categories.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <FadeInUp className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpSectionCategories")}</h2>
      </FadeInUp>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c, i) => {
          const Icon = categoryIcon(c.icon_name);
          return (
            <FadeInUp key={c.id} delay={(i % 4) * 0.06}>
              <button type="button" onClick={() => void nav({ to: "/catalog", search: { category: c.slug } })}
                className="group relative block aspect-square w-full overflow-hidden rounded-3xl border border-[color:var(--glass-border)] text-left shadow-[var(--shadow-md)]">
                {c.image_url
                  ? <img src={c.image_url} alt={c.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
                <div className="absolute inset-0 bg-black/40" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4 text-white">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden />
                  <span className="text-lg font-bold">{c.name}</span>
                </div>
              </button>
            </FadeInUp>);
        })}
      </div>
    </section>
  );
}
