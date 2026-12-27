import { useEffect, useRef, useState } from "react";

// IntersectionObserver que REPITE: marca inView al entrar en vista y lo quita al salir, para re-animar
// cada vez que el módulo vuelve a aterrizar (a diferencia de useScrollReveal, que revela una sola vez).
export function useRevealRepeat(threshold = 0.4) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? false), { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}
