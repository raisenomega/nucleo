import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";

// Aviso de "nueva versión": tras un deploy, el SW nuevo (skipWaiting + clients.claim) toma control y dispara
// controllerchange, pero la pestaña sigue con el JS viejo hasta recargar. Mostramos un aviso con botón Actualizar.
// Además pedimos reg.update() al volver el foco (y cada 15 min) para detectar el deploy sin tener que navegar.
const PANEL_HOSTS = ["nucleoraisen.com", "www.nucleoraisen.com", "nucleo-blush.vercel.app"];
const isPanelHost = (): boolean =>
  typeof location !== "undefined" && (location.hostname.startsWith("app.") || PANEL_HOSTS.includes(location.hostname));

export function UpdatePrompt() {
  const { locale } = useI18n(); const es = locale === "es";
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!isPanelHost() || !("serviceWorker" in navigator)) return;
    const sw = navigator.serviceWorker;
    const hadController = !!sw.controller; // false en la primera visita → ignoramos el claim inicial
    const onChange = () => { if (hadController) setShow(true); };
    const check = () => { void sw.ready.then((reg) => reg.update()).catch(() => undefined); };
    const onVis = () => { if (document.visibilityState === "visible") check(); };
    sw.addEventListener("controllerchange", onChange);
    document.addEventListener("visibilitychange", onVis);
    const iv = window.setInterval(check, 15 * 60 * 1000);
    return () => { sw.removeEventListener("controllerchange", onChange); document.removeEventListener("visibilitychange", onVis); clearInterval(iv); };
  }, []);
  if (!show) return null;
  return (
    <div role="alert" className="fixed inset-x-0 bottom-0 z-[100] flex flex-wrap items-center justify-center gap-3 border-t border-border bg-card px-4 py-3 text-sm shadow-lg">
      <span className="font-semibold text-foreground">{es ? "Nueva versión disponible" : "New version available"}</span>
      <button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-primary px-4 py-1.5 font-bold text-primary-foreground">{es ? "Actualizar" : "Update"}</button>
      <button type="button" onClick={() => setShow(false)} aria-label={es ? "Cerrar" : "Close"} className="text-muted-foreground hover:text-foreground">✕</button>
    </div>
  );
}
