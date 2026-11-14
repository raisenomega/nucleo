// Dos chips del COO (solo ceo/superadmin): disparan el Informe de Junta. Parcial=3 acciones/agente,
// Completo=12. Al clic, el composer precarga "Quiero el informe de mi negocio" y con Enter arranca.
export function AgentReportChips({ onPick }: { onPick: (count: number) => void }) {
  const chip = "rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary";
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      <button type="button" onClick={() => onPick(3)} className={chip}>📊 Informe parcial</button>
      <button type="button" onClick={() => onPick(12)} className={chip}>📈 Informe completo</button>
    </div>
  );
}
