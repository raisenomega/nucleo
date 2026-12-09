import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { DashTicker } from "@finance/presentation/DashTicker";
import { DashMarketPanel } from "@finance/presentation/DashMarketPanel";

// Ticker en vivo + chevron que despliega HACIA ABAJO (sin salir del panel) la gráfica + buscador de acción.
// Layout: devuelve DOS items flex — la barra (a la derecha) y el panel (basis-full, baja a su propia línea);
// debe vivir dentro del flex-wrap de la fila del título del dashboard. El watchlist persistente llega en T3.
export function DashMarket({ locale }: { locale: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [symbol, setSymbol] = useState("NASDAQ:AAPL");
  return (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-1.5 md:max-w-2xl">
        <DashTicker locale={locale} />
        <div className="flex shrink-0 flex-col items-center gap-0.5">
          <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer"
            className="text-[9px] font-bold uppercase leading-none tracking-tight text-muted-foreground hover:text-foreground">TradingView</a>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} title={t("dashMarketToggle")}
            className="rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-secondary">
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      {open && <DashMarketPanel symbol={symbol} onSymbol={setSymbol} locale={locale} />}
    </>
  );
}
