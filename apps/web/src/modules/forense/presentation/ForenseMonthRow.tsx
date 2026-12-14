import { useState } from "react";
import { ChevronDown, Lock, Unlock } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForensePackageView, type PkgFull } from "@forense/presentation/ForensePackageView";
import { ForensePackageTeaser, type PkgTeaser } from "@forense/presentation/ForensePackageTeaser";

export interface OptimizerMonth {
  month: string;
  hasRun: boolean;
  status: string;
  unlocked: boolean;
}

type PkgResp =
  | { state: "none" }
  | { state: "locked"; period: string; teaser: PkgTeaser }
  | { state: "unlocked"; period: string; package: PkgFull["package"]; provenance: PkgFull["provenance"]; generated_at: string };

// Fila de un mes del feed IGUALA. Candado honesto + al clic (si hay paquete listo) despliega: teaser redactado
// si está bloqueado, paquete completo si está desbloqueado. El contenido llega SOLO por el RPC gateado.
export function ForenseMonthRow({ m }: { m: OptimizerMonth }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<PkgResp | null>(null);
  const [loading, setLoading] = useState(false);
  const ready = m.hasRun && m.status === "ready";
  const label = new Date(`${m.month}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { month: "long", year: "numeric" });
  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && !data && ready) {
      setLoading(true);
      const { data: r } = await supabase.rpc("get_optimizer_package", { p_period_month: m.month });
      setData((r as unknown as PkgResp | null) ?? { state: "none" });
      setLoading(false);
    }
  };
  return (
    <div className="rounded-2xl border border-border bg-card">
      <button type="button" onClick={ready ? toggle : undefined} className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left">
        <span className="text-sm font-bold capitalize text-foreground">{label}</span>
        <span className="flex items-center gap-2">
          {m.unlocked ? (
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700"><Unlock className="h-3.5 w-3.5" /> {t("forensePkgUnlocked")}</span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground"><Lock className="h-3.5 w-3.5" /> {t("forensePkgLocked")}</span>
          )}
          {ready && <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />}
        </span>
      </button>
      {open && ready && (
        loading ? (
          <p className="px-5 pb-5 text-sm text-muted-foreground">{t("forensePkgLoading")}</p>
        ) : data?.state === "unlocked" ? (
          <ForensePackageView data={{ period: data.period, package: data.package, provenance: data.provenance, generated_at: data.generated_at }} />
        ) : data?.state === "locked" ? (
          <ForensePackageTeaser teaser={data.teaser} />
        ) : (
          <p className="px-5 pb-5 text-sm text-muted-foreground">{t("forensePkgNone")}</p>
        )
      )}
    </div>
  );
}
