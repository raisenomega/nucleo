import { useCallback, useEffect, useRef, useState } from "react";

// Auto-avance del carrusel con barra de progreso (rAF, pausa en hover). Devuelve el índice activo normalizado.
export function useCarouselAuto(count: number, intervalMs = 6000) {
  const [page, setPage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState(false);
  const elapsed = useRef(0);
  const last = useRef<number | null>(null);

  const reset = useCallback(() => { elapsed.current = 0; last.current = null; setProgress(0); }, []);
  const goTo = useCallback((i: number) => {
    reset();
    setPage((p) => {
      const a = count > 0 ? ((p % count) + count) % count : 0;
      let diff = i - a;
      if (diff > count / 2) diff -= count; else if (diff < -count / 2) diff += count;
      return p + diff;
    });
  }, [count, reset]);

  useEffect(() => {
    if (hovered || count <= 1) { last.current = null; return; }
    let raf = 0;
    const step = (t: number) => {
      if (last.current === null) last.current = t;
      elapsed.current += t - last.current; last.current = t;
      if (elapsed.current >= intervalMs) { elapsed.current = 0; last.current = null; setProgress(0); setPage((p) => p + 1); return; }
      setProgress(Math.min((elapsed.current / intervalMs) * 100, 100));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); last.current = null; };
  }, [page, hovered, count, intervalMs]);

  const active = count > 0 ? ((page % count) + count) % count : 0;
  return { active, progress, goTo, setHovered };
}
