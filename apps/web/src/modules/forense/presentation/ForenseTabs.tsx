import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { ForenseComplianceNotice } from "@forense/presentation/ForenseComplianceNotice";
import { ForenseCockpit } from "@forense/presentation/ForenseCockpit";
import { ForenseConnections } from "@forense/presentation/ForenseConnections";
import { ForenseFormsCard } from "@forense/presentation/ForenseFormsCard";
import { ForenseModeButton } from "@forense/presentation/ForenseModeButton";
import { ForenseDeductions } from "@forense/presentation/ForenseDeductions";
import { ForenseDraftsCard } from "@forense/presentation/ForenseDraftsCard";
import { ForenseMonthlyFeed } from "@forense/presentation/ForenseMonthlyFeed";
import { ForenseObservations } from "@forense/presentation/ForenseObservations";
import { ForenseActions } from "@forense/presentation/ForenseActions";
import { ForenseReconciliation } from "@forense/presentation/ForenseReconciliation";
import { ForenseSources } from "@forense/presentation/ForenseSources";
import { ForenseUploads } from "@forense/presentation/ForenseUploads";
import { ForenseSoon } from "@forense/presentation/ForenseSoon";

type Tab = "resumen" | "paquetes" | "borradores" | "observaciones" | "acciones" | "auditoria" | "modo" | "fuentes" | "deducciones" | "compartir";
const TABS: Tab[] = ["resumen", "paquetes", "borradores", "observaciones", "acciones", "auditoria", "modo", "fuentes", "deducciones", "compartir"];
const PHASE: Record<string, string> = { compartir: "FF-12" };

// Chip-nav interno de /forense (como Agentes). Resumen = aviso gratis + planillas + estado del mes (FF-3).
// Cada chip restante muestra su superficie cuando aterriza su fase; mientras, placeholder honesto marcado.
export function ForenseTabs({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("resumen");
  const label: Record<Tab, string> = {
    resumen: t("forenseTabResumen"), paquetes: t("forenseTabPaquetes"), borradores: t("forenseTabBorradores"), observaciones: t("forenseTabObservaciones"),
    acciones: t("forenseTabAcciones"), auditoria: t("forenseTabAuditoria"), modo: t("forenseTabModo"), fuentes: t("forenseTabFuentes"), deducciones: t("forenseTabDeducciones"), compartir: t("forenseTabCompartir"),
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((x) => (
          <button key={x} type="button" onClick={() => setTab(x)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${tab === x ? "bg-primary text-primary-foreground" : "border border-border bg-transparent text-foreground"}`}>
            {label[x]}
          </button>
        ))}
      </div>
      {tab === "resumen" && (
        <div className="space-y-5">
          <ForenseComplianceNotice />
          <ForenseCockpit onOpenPaquetes={() => setTab("paquetes")} />
          <ForenseConnections onOpenCompartir={() => setTab("compartir")} />
          <ForenseFormsCard />
        </div>
      )}
      {tab === "modo" &&
        (active ? (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5">
            <ForenseModeButton />
          </div>
        ) : (
          <ForenseSoon label={t("forenseModoLocked")} />
        ))}
      {tab === "deducciones" && <ForenseDeductions active={active} />}
      {tab === "borradores" && <ForenseDraftsCard />}
      {tab === "paquetes" && <ForenseMonthlyFeed active={active} />}
      {tab === "observaciones" && <ForenseObservations />}
      {tab === "acciones" && <ForenseActions active={active} />}
      {tab === "auditoria" && <ForenseReconciliation active={active} />}
      {tab === "fuentes" && (
        <div className="space-y-5">
          <ForenseSources />
          <ForenseUploads active={active} />
        </div>
      )}
      {tab === "compartir" && (
        <ForenseSoon label={`${t("forenseSoon")} · ${label.compartir} (${PHASE.compartir})`} />
      )}
    </div>
  );
}
