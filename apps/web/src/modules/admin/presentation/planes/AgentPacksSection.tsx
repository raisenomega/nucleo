import { SectionHeader } from "./SectionHeader";
import { AgentPackRow } from "./AgentPackRow";
import { AGENT_PACKS, SAVINGS } from "./packs.data";

// Sección 2 — Agent Packs (pág. 02). Tres packs + tabla de ahorro vs agentes individuales.
export function AgentPacksSection() {
  return (
    <section>
      <SectionHeader tag="02 · AGENT PACKS" />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">AGENTES IA</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">Agent Packs<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">Sobre cualquier plan base, activas un pack de agentes IA especializados. Tres niveles. Activación o cancelación sin fricción.</p>
      <div className="mt-8 space-y-4">{AGENT_PACKS.map((p) => <AgentPackRow key={p.name} pack={p} />)}</div>
      <p className="mt-12 text-sm font-bold tracking-[0.15em] text-neutral-400">CUÁNTO AHORRAS VS COMPRAR AGENTES INDIVIDUALES</p>
      <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-neutral-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-900 text-[11px] uppercase tracking-wider text-white">
            <tr><th className="px-4 py-3 font-semibold">Pack</th><th className="px-4 py-3 font-semibold">Precio individual sumado</th><th className="px-4 py-3 font-semibold">Precio pack</th><th className="px-4 py-3 font-semibold">Ahorro</th></tr>
          </thead>
          <tbody>
            {SAVINGS.map((s) => (
              <tr key={s.pack} className="bg-white">
                <td className="px-4 py-3 font-bold text-neutral-800">{s.pack}</td>
                <td className="px-4 py-3 text-neutral-600">{s.individual}</td>
                <td className="px-4 py-3 text-neutral-600">{s.packPrice}</td>
                <td className="px-4 py-3 font-bold text-amber-500">{s.discount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
