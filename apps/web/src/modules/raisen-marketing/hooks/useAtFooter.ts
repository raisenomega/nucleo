import { useEffect, useState } from "react";

// true SOLO cuando el scroll llega de verdad al final (el footer ya domina la pantalla), para ocultar el nav
// fijo y ver solo el logo grande. Se mide por posición de scroll: la intersección geométrica del logo dispara
// ~1 pantalla antes porque el footer es sticky y vive detrás de los módulos. Umbral: último ~40% de pantalla.
export function useAtFooter(): boolean {
  const [atFooter, setAtFooter] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      setAtFooter(remaining < window.innerHeight * 0.4);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  return atFooter;
}
