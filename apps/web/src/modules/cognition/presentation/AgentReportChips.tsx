import { reportPresets, type ReportPreset } from "@cognition/domain/agent-report-preset";

// Chips del COO (solo ceo/superadmin): disparan el Informe de Junta por PRESET de período
// (Semanal / Mensual). Van en la MISMA fila que los chips de formato, junto a "Reporte".
export function AgentReportChips({ onPick }: { onPick: (preset: ReportPreset) => void }) {
  const chip = "rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary";
  return (
    <>
      {reportPresets(new Date()).map((p) => <button key={p.key} type="button" onClick={() => onPick(p)} className={chip}>{p.label}</button>)}
    </>
  );
}
