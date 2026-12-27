import { useEffect, useState } from "react";

// true cuando el logo del footer entra en viewport. Sirve para ocultar el nav fijo al llegar al footer y no
// mostrar "NÚCLEO" dos veces (logo del header + logo grande del footer). Observa #footer-logo (client-only).
export function useAtFooter(): boolean {
  const [hit, setHit] = useState(false);
  useEffect(() => {
    const el = document.getElementById("footer-logo");
    if (!el) return;
    const io = new IntersectionObserver((entries) => setHit(entries[0]?.isIntersecting ?? false), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return hit;
}
