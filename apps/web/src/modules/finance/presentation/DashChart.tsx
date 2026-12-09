import { useEffect, useRef } from "react";

// Gráfica avanzada de TradingView (Advanced Chart) para un símbolo. Iframe de terceros GRATIS (sin key),
// SSR-safe (script solo en cliente), fail-safe (si no carga, queda vacío). Se re-inyecta al cambiar símbolo.
export function DashChart({ symbol, locale }: { symbol: string; locale: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    host.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    s.async = true;
    s.innerHTML = JSON.stringify({
      autosize: true, symbol, interval: "D", timezone: "Etc/UTC",
      theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
      style: "1", locale: locale === "en" ? "en" : "es", allow_symbol_change: true,
      support_host: "https://www.tradingview.com",
    });
    host.appendChild(s);
    return () => { host.innerHTML = ""; };
  }, [symbol, locale]);
  return <div ref={ref} className="tradingview-widget-container h-[52vh] min-h-[360px] w-full overflow-hidden rounded-lg" />;
}
