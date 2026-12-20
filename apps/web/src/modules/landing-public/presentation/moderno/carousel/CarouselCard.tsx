import { ArrowUpRight } from "lucide-react";
import type { CarouselSlide } from "@landing-public/presentation/moderno/carousel/carousel-slides";

const GRAD = "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))";

// Card del carrusel: central expandida (texto + imagen) vs peek lateral (etiqueta rotada). Sin imagen externa:
// usa la del tenant y cae a un gradiente con sus colores. Geometría por CSS (responsive, sin px por breakpoint).
export function CarouselCard({ slide, on, onClick }: { slide: CarouselSlide; on: boolean; onClick: () => void }) {
  const img = slide.imageUrl;
  return (
    <div onClick={on ? undefined : onClick} role="group" aria-roledescription="slide" aria-label={slide.name}
      className={`relative flex-none self-center overflow-hidden rounded-[28px] border border-[color:var(--glass-border)] bg-[color:hsl(var(--lp-surface-elevated))] shadow-[var(--shadow-md)] transition-all duration-500 ease-out ${on ? "h-[460px] w-[min(92vw,720px)]" : "h-[400px] w-[clamp(44px,8vw,90px)] cursor-pointer"}`}>
      {!on && (
        <>
          {img
            ? <img src={img} alt={slide.name} className="absolute inset-0 h-full w-full object-cover" />
            : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
          <div className="absolute inset-0 bg-black/40" aria-hidden />
          <span className="absolute bottom-24 left-1/2 -translate-x-1/2 rotate-90 whitespace-nowrap text-base font-semibold text-white">{slide.name}</span>
        </>
      )}
      {on && (
        <div className="flex h-full w-full flex-col gap-5 p-6 md:flex-row md:p-8">
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              {slide.badge && <span className="mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "hsl(var(--tenant-accent-hsl))" }}>{slide.badge}</span>}
              <h3 className="text-2xl font-extrabold leading-tight text-[color:hsl(var(--lp-fg))] md:text-4xl">{slide.name}</h3>
              {slide.description && <p className="mt-3 line-clamp-4 text-sm text-[color:hsl(var(--lp-muted))] md:text-base">{slide.description}</p>}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              {slide.priceLabel && <span className="text-xl font-extrabold text-[color:hsl(var(--lp-fg))]">{slide.priceLabel}</span>}
              <a href={slide.href} className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold text-white" style={{ background: "hsl(var(--tenant-primary-hsl))" }}>
                {slide.cta}<ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>
          <div className="relative min-h-[160px] flex-1 overflow-hidden rounded-[20px] md:min-h-0">
            {img
              ? <img src={img} alt={slide.name} className="h-full w-full object-cover" />
              : <div className="h-full w-full" style={{ background: GRAD }} aria-hidden />}
          </div>
        </div>
      )}
    </div>
  );
}
