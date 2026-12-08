import { useEffect, useRef } from "react";

// Barra de cotizaciones en vivo (TradingView Ticker Tape): los números corren de derecha a izquierda en
// una sola línea. Iframe de terceros GRATIS (sin key); su marca "TradingView" es el badge de procedencia.
// SSR-safe: el script se inyecta solo en el cliente (useEffect). Fail-safe: si no carga, la barra queda vacía.
const SYMBOLS = [
  { proName: "FOREXCOM:SPXUSD", title: "S&P 500" }, { proName: "NASDAQ:AAPL", title: "Apple" },
  { proName: "NASDAQ:MSFT", title: "Microsoft" }, { proName: "NASDAQ:NVDA", title: "NVIDIA" },
  { proName: "NASDAQ:GOOGL", title: "Alphabet" }, { proName: "NASDAQ:AMZN", title: "Amazon" },
  { proName: "NASDAQ:TSLA", title: "Tesla" }, { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
  { proName: "BITSTAMP:ETHUSD", title: "Ethereum" }, { proName: "TVC:GOLD", title: "Oro" },
];

export function DashTicker({ locale }: { locale: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    host.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    s.async = true;
    s.innerHTML = JSON.stringify({
      symbols: SYMBOLS, showSymbolLogo: true, isTransparent: true, displayMode: "adaptive",
      colorTheme: document.documentElement.classList.contains("dark") ? "dark" : "light",
      locale: locale === "en" ? "en" : "es",
    });
    host.appendChild(s);
    return () => { host.innerHTML = ""; };
  }, [locale]);
  return <div ref={ref} className="tradingview-widget-container min-w-0 overflow-hidden" />;
}
