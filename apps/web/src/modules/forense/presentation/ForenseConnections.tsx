import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import type { TranslationKey } from "@shared/i18n/translations.keys";

type Conn = { connected: boolean };
type Conns = { cpa: Conn; decretos: Conn; legado: Conn };
const ROWS: { key: keyof Conns; name: TranslationKey; none: TranslationKey; btn: TranslationKey }[] = [
  { key: "cpa", name: "forenseConnCpa", none: "forenseConnCpaNone", btn: "forenseConnCpaBtn" },
  { key: "decretos", name: "forenseConnDecretos", none: "forenseConnDecretosNone", btn: "forenseConnDecretosBtn" },
  { key: "legado", name: "forenseConnLegado", none: "forenseConnLegadoNone", btn: "forenseConnLegadoBtn" },
];
const DORMANT =
  "cursor-not-allowed rounded-lg border border-border bg-transparent px-3 py-1.5 text-xs font-bold text-muted-foreground opacity-60";

// FF-13b · Hub del ecosistema (bloque 5). get_forense_connections devuelve la forma final (hoy todo no-conectado;
// cada producto hermano la voltea al existir). Único hand-off vivo = "Enviar link" → chip Compartir (FF-12).
export function ForenseConnections({ onOpenCompartir }: { onOpenCompartir: () => void }) {
  const { t } = useI18n();
  const [conns, setConns] = useState<Conns | null>(null);
  useEffect(() => {
    void supabase.rpc("get_forense_connections").then(({ data }) => {
      if (data) setConns(data as Conns);
    });
  }, []);
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("forenseConnTitle")}</div>
      <p className="mb-3 mt-1 text-xs text-muted-foreground">{t("forenseConnIntro")}</p>
      <div className="space-y-2">
        {ROWS.map((r) => (
          <div key={r.key} className="flex items-center gap-3 rounded-xl border border-border px-4 py-2.5">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${conns?.[r.key]?.connected ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-foreground">{t(r.name)}</div>
              <div className="text-xs text-muted-foreground">{t(r.none)}</div>
            </div>
            <button type="button" disabled className={DORMANT}>
              {t(r.btn)}
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 border-t border-border pt-3">
        <div className="mb-2 text-xs font-bold text-muted-foreground">{t("forenseConnEntregarTitle")}</div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled className={DORMANT}>
            {t("forenseConnDarAcceso")}
          </button>
          <button
            type="button"
            onClick={onOpenCompartir}
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
          >
            {t("forenseConnEnviarLink")}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t("forenseConnNota")}</p>
      </div>
    </div>
  );
}
