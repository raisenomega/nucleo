import { useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { AgentHireCard } from "@cognition/presentation/AgentHireCard";
import { AgentHireModal } from "@cognition/presentation/AgentHireModal";
import { MarketplaceMenu } from "@cognition/presentation/MarketplaceMenu";
import { MarketplacePanel } from "@cognition/presentation/MarketplacePanel";

// Marketplace "Equipo de Agentes": fichas de compra individual + shell de drawers igual que /agentes
// (izq: agentes por mesa; der: panel plegable). Fondo blanco. Clic en el menú hace scroll a la ficha.
export function AgentMarketplacePage() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const [hiring, setHiring] = useState<CatalogAgent | null>(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [sel, setSel] = useState("");
  const pick = (code: string) => {
    setSel(code);
    document.getElementById(`ag-${code}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden bg-white text-neutral-900">
      <MarketplaceMenu agents={agents} open={menuOpen} selected={sel} onPick={pick} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-white px-4 py-3">
          <button type="button" onClick={() => setMenuOpen((v) => !v)} title="Menú" className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelLeft className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold">{en ? "Agents Team" : "Equipo de Agentes"}</h1>
            <p className="truncate text-xs text-neutral-500">{en ? "Hire specialist AI agents. Real price." : "Contrata agentes IA especialistas. Precio real."}</p>
          </div>
          <button type="button" onClick={() => setPanelOpen((v) => !v)} title="Panel" className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelRight className="h-5 w-5" /></button>
        </header>
        {loading
          ? <p className="p-6 text-sm text-neutral-500">{en ? "Loading…" : "Cargando…"}</p>
          : <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {agents.map((a) => (
                <div key={a.code} id={`ag-${a.code}`} className={sel === a.code ? "rounded-2xl ring-2 ring-amber-500" : ""}>
                  <AgentHireCard agent={a} active={active.has(a.code)} onHire={setHiring} />
                </div>
              ))}
            </div>}
      </div>
      <MarketplacePanel open={panelOpen} />
      {hiring && <AgentHireModal agent={hiring} onClose={() => setHiring(null)} />}
    </div>
  );
}
