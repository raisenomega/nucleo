// Dos chips del COO (solo ceo/superadmin): disparan el Informe de Junta. Van en la MISMA fila que los
// chips de formato (al final, junto a "Reporte"). Parcial=3 acciones/agente, Completo=12.
export function AgentReportChips({ onPick }: { onPick: (count: number) => void }) {
  const chip = "rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary";
  return (
    <>
      <button type="button" onClick={() => onPick(3)} className={chip}>📊 Informe parcial</button>
      <button type="button" onClick={() => onPick(12)} className={chip}>📈 Informe completo</button>
    </>
  );
}
