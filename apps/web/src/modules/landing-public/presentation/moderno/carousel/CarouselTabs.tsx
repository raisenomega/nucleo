import type { CarouselSlide } from "@landing-public/presentation/moderno/carousel/carousel-slides";

// Tira de tabs-progreso bajo el carrusel. El tab activo se ensancha y muestra el avance del auto-play.
export function CarouselTabs({ slides, active, progress, onPick }: { slides: CarouselSlide[]; active: number; progress: number; onPick: (i: number) => void }) {
  return (
    <div role="tablist" aria-label="Productos" className="mt-6 flex items-center justify-center gap-1.5">
      {slides.map((s, i) => {
        const on = i === active;
        return (
          <button key={s.id} type="button" role="tab" aria-selected={on} aria-label={s.name} onClick={() => onPick(i)}
            className={`h-2 overflow-hidden rounded-full transition-[width] duration-300 ${on ? "w-20" : "w-2"}`}
            style={{ background: "hsl(var(--lp-muted) / 0.35)" }}>
            {on && <span className="block h-full rounded-full" style={{ width: `${progress}%`, background: "hsl(var(--tenant-primary-hsl))" }} aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
