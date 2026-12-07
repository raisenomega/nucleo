import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { useMyAgentPerformance } from "@admin/application/useMyAgentPerformance.hook";
import { useMyAgentDaily } from "@admin/application/useMyAgentDaily.hook";
import type { AgentMesa } from "@cognition/domain/agent-catalog.types";
import { AgentBarsChart } from "./AgentBarsChart";
import { AgentShareDonut } from "./AgentShareDonut";
import { AgentGrowthLines } from "./AgentGrowthLines";
import { AgentMesaSummary } from "./AgentMesaSummary";

// Modal "Ver todos": performance REAL de agentes este mes (nombres reales, tokens de IA, por mesa). A
// pantalla vía ScreenModal (Escape/[x] cierran). Identidad núcleo. Solo lectura, datos de ai_usage_log.
export function AgentPerformanceModal({ onClose }: { onClose: () => void }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const { agents } = useAgentCenter(supabaseAgentCatalogRepository);
  const { data } = useMyAgentPerformance();
  const { data: daily } = useMyAgentDaily();
  const meta = new Map(agents.map((a) => [a.code, { name: en ? a.nameEn : a.name, mesa: a.mesa }]));
  const nameOf = (c: string) => meta.get(c)?.name ?? c;
  const mesaOf = (c: string): AgentMesa | null => meta.get(c)?.mesa ?? null;
  const perf = data?.agents ?? [];
  const bars = perf.slice(0, 12).map((a) => ({ name: nameOf(a.agent), calls: a.calls, ok: a.ok }));
  const share = perf.map((a) => ({ name: nameOf(a.agent), calls: a.calls }));
  const rate = data && data.totalCalls > 0 ? Math.round((data.totalOk / data.totalCalls) * 100) : 0;
  const nf = (n: number) => n.toLocaleString(en ? "en-US" : "es-PR");
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-6xl">
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground md:text-2xl">{en ? "Agent performance" : "Performance de agentes"}<span className="text-amber-500">.</span></h2>
          <p className="text-xs text-muted-foreground">{en ? "This month · real usage from your agents" : "Este mes · uso real de tus agentes"}</p>
        </div>
        <div className="flex items-start gap-4">
          <div className="text-right">
            <p className="font-display text-2xl font-bold text-foreground">{nf(data?.totalTokens ?? 0)}</p>
            <p className="text-xs text-muted-foreground">{en ? "AI tokens · this month" : "Tokens de IA · este mes"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={en ? "Close" : "Cerrar"} className="rounded p-1 text-muted-foreground hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="space-y-5 p-5">
        <div className="flex flex-wrap gap-6 text-sm">
          <span><span className="font-bold text-foreground">{nf(data?.totalCalls ?? 0)}</span> <span className="text-muted-foreground">{en ? "interactions" : "interacciones"}</span></span>
          <span><span className="font-bold text-foreground">{rate}%</span> <span className="text-muted-foreground">{en ? "hit rate" : "tasa de acierto"}</span></span>
        </div>
        <AgentBarsChart rows={bars} />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <AgentShareDonut rows={share} />
          <AgentGrowthLines daily={daily} nameOf={nameOf} />
        </div>
        <AgentMesaSummary agents={perf} mesaOf={mesaOf} />
      </div>
    </ScreenModal>
  );
}
