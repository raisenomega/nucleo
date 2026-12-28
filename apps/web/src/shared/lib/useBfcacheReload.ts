import { useEffect } from "react";

// Cierra el hueco de bfcache en páginas de auth: al restaurar desde el back-forward cache el navegador NO
// remonta React ni re-corre los guards, así que forzamos recarga para re-decidir con la sesión viva.
export function useBfcacheReload(): void {
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
}
