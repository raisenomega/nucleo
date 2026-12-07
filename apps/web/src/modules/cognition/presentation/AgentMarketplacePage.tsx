import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import type { CatalogAgent, AgentMesa } from "@cognition/domain/agent-catalog.types";
import { MESA_LABEL, MESA_LABEL_EN } from "@cognition/domain/agent-catalog.types";
import { AgentHireCard } from "@cognition/presentation/AgentHireCard";
import { AgentHireModal } from "@cognition/presentation/AgentHireModal";

const MESAS: AgentMesa[] = ["finanzas_fiscal", "comercial", "operaciones", "compliance", "inteligencia"];
const chip = (on: boolean): string =>
  `rounded-full px-3 py-1 text-xs font-medium ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`;

// Marketplace "Equipo de Agentes": 21 fichas comerciales (persona + precio real + límites honestos).
export function AgentMarketplacePage() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const [mesa, setMesa] = useState<AgentMesa | "all">("all");
  const [hiring, setHiring] = useState<CatalogAgent | null>(null);
  const shown = useMemo(() => agents.filter((a) => mesa === "all" || a.mesa === mesa), [agents, mesa]);
  const label = (m: AgentMesa) => (en ? MESA_LABEL_EN : MESA_LABEL)[m];
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link to="/agentes" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> {en ? "Back to agents" : "Volver a agentes"}
      </Link>
      <h1 className="font-display text-2xl font-bold text-foreground">{en ? "Agents Team" : "Equipo de Agentes"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{en ? "Hire specialist AI agents by the desk. Honest scope, real price." : "Contrata agentes IA especialistas por mesa. Alcance honesto, precio real."}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setMesa("all")} className={chip(mesa === "all")}>{en ? "All" : "Todos"}</button>
        {MESAS.map((m) => <button key={m} type="button" onClick={() => setMesa(m)} className={chip(mesa === m)}>{label(m)}</button>)}
      </div>
      {loading
        ? <p className="mt-8 text-sm text-muted-foreground">{en ? "Loading…" : "Cargando…"}</p>
        : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((a) => <AgentHireCard key={a.code} agent={a} active={active.has(a.code)} onHire={setHiring} />)}
          </div>}
      {hiring && <AgentHireModal agent={hiring} onClose={() => setHiring(null)} />}
    </div>
  );
}
