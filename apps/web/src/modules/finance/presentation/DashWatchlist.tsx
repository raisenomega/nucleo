import { Plus, Star, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useWatchlist } from "@finance/presentation/useWatchlist.hook";

// Mi portafolio: lista de símbolos del usuario persistida en DB (tenant_id + RLS solo-dueño). Clic en un símbolo
// lo carga en la gráfica; el botón + agrega el símbolo actual; la X lo quita. Vive al lado del Advanced Chart.
export function DashWatchlist({ current, onPick }: { current: string; onPick: (s: string) => void }) {
  const { t } = useI18n();
  const { items, add, remove, has } = useWatchlist();
  return (
    <div className="flex w-full shrink-0 flex-col gap-1.5 md:w-44">
      <button type="button" onClick={() => void add(current)} disabled={has(current)}
        className="flex items-center justify-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs font-semibold text-foreground transition hover:bg-secondary disabled:opacity-40">
        <Plus className="h-3.5 w-3.5" /> {current}
      </button>
      {items.length === 0 ? (
        <p className="flex items-center gap-1.5 px-1 py-2 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5" /> {t("watchEmpty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((s) => (
            <li key={s} className="flex items-center gap-1">
              <button type="button" onClick={() => onPick(s)}
                className={`min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-left text-xs font-medium transition hover:bg-secondary ${s === current ? "bg-secondary text-foreground" : "text-muted-foreground"}`}>
                {s}
              </button>
              <button type="button" onClick={() => void remove(s)} title={t("watchRemove")}
                className="rounded-lg p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
