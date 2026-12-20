import { CarouselCard } from "@landing-public/presentation/moderno/carousel/CarouselCard";
import type { CarouselSlide } from "@landing-public/presentation/moderno/carousel/carousel-slides";

// Ventana visible del anillo: central + hasta 2 peeks por lado (maxSide garantiza índices únicos, sin duplicar).
export function CarouselTrack({ slides, active, onPick }: { slides: CarouselSlide[]; active: number; onPick: (i: number) => void }) {
  const n = slides.length;
  const maxSide = Math.max(0, Math.min(2, Math.floor((n - 1) / 2)));
  const offsets: number[] = [];
  for (let o = -maxSide; o <= maxSide; o++) offsets.push(o);
  return (
    <div className="flex items-center justify-center gap-3 overflow-hidden px-2">
      {offsets.map((off) => {
        const idx = ((active + off) % n + n) % n;
        const s = slides[idx];
        if (!s) return null;
        return <CarouselCard key={s.id} slide={s} on={off === 0} onClick={() => onPick(idx)} />;
      })}
    </div>
  );
}
