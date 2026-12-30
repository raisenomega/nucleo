import { BarChart3, Star } from "lucide-react";
import { useProRequests } from "./useProRequests.hook";
import { useMyProfileView } from "./useMyProfileView.hook";
import { DIR_ANALYTICS_COPY } from "@directorio-public/data/directorio-analytics.copy";
import type { DirLang } from "@directorio-public/data/copy";

const TILE = "rounded-lg border border-border bg-card p-3";
const SENT = ["proposed", "awarded", "declined"];

// DIR-R30 · Pestaña Analytics del panel del pro: métricas reales (recibidas, propuestas enviadas, tasa de
// adjudicación, adjudicados/rechazados, rating) desde useProRequests + useMyProfileView. Sin BD/RPC nuevo.
export function ProAnalyticsPro({ lang }: { lang: DirLang }) {
  const c = DIR_ANALYTICS_COPY[lang];
  const { rows } = useProRequests();
  const { pro } = useMyProfileView();
  const received = rows.length;
  const sent = rows.filter((r) => SENT.includes(r.status)).length;
  const awarded = rows.filter((r) => r.status === "awarded").length;
  const rejected = rows.filter((r) => r.status === "declined").length;
  const winRate = sent > 0 ? Math.round((awarded / sent) * 100) : 0;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h2 className="font-display text-lg font-bold text-foreground">{c.title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{c.intro}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.received}</p><p className="text-lg font-bold text-foreground">{received}</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.sent}</p><p className="text-lg font-bold text-foreground">{sent}</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.winRate}</p><p className="text-lg font-bold text-primary">{winRate}%</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.awarded}</p><p className="text-lg font-bold text-green-600">{awarded}</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.rejected}</p><p className="text-lg font-bold text-red-600">{rejected}</p></div>
        <div className={TILE}>
          <p className="text-xs text-muted-foreground">{c.rating}</p>
          <p className="inline-flex items-center gap-1 text-lg font-bold text-foreground"><Star className="h-4 w-4 fill-current text-amber-500" />{pro ? pro.ratingAvg.toFixed(1) : "0.0"} <span className="text-xs font-normal text-muted-foreground">({pro?.reviewsCount ?? 0} {c.reviews})</span></p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{c.income}: {c.incomeSoon}</p>
    </div>
  );
}
