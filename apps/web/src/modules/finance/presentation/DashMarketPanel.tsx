import { useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { DashChart } from "@finance/presentation/DashChart";
import { DashWatchlist } from "@finance/presentation/DashWatchlist";

// Panel que se despliega bajo el ticker: buscador de acción (escribe "AAPL" → la gráfica carga ese símbolo),
// watchlist (mi portafolio, DB) al lado y Advanced Chart de TradingView. Todo sin salir del panel.
export function DashMarketPanel({ symbol, onSymbol, locale }: {
  symbol: string; onSymbol: (s: string) => void; locale: string;
}) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  return (
    <div className="w-full basis-full space-y-3 rounded-2xl border border-border bg-card p-3">
      <form onSubmit={(e) => { e.preventDefault(); const v = q.trim().toUpperCase(); if (v) { onSymbol(v); setQ(""); } }} className="flex items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("dashSymbolPh")}
          className="w-44 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground" />
        <button type="submit" className="rounded-lg bg-primary p-1.5 text-primary-foreground" aria-label={t("dashSymbolSearch")}>
          <Search className="h-4 w-4" />
        </button>
        <span className="text-xs font-bold text-muted-foreground">{symbol}</span>
      </form>
      <div className="flex flex-col gap-3 md:flex-row">
        <DashWatchlist current={symbol} onPick={onSymbol} />
        <div className="min-w-0 flex-1">
          <DashChart symbol={symbol} locale={locale} />
        </div>
      </div>
    </div>
  );
}
