import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAgentBoard } from "@cognition/application/useAgentBoard.hook";
import { supabaseAgentReportRepository } from "@cognition/infrastructure/supabase-agent-report.repository";
import { AGENT_META, agentMeta } from "@cognition/domain/agent-meta";
import { AgentComposer } from "@cognition/presentation/AgentComposer";

const AGENTS = Object.keys(AGENT_META).filter((c) => c !== "coo_virtual");
const KIND: Record<string, string> = { hallazgo: "💡", pregunta: "❓", respuesta: "↩️", sintesis: "🧭" };

// Mesa Colectiva (pizarrón A2A) — MISMA consistencia que el chat de agente (mismo body + input AgentComposer),
// para que el usuario no se confunda. Los agentes elegidos colaboran por rondas PLANAS; el COO sintetiza.
export function AgentBoardPage() {
  const b = useAgentBoard(supabaseAgentReportRepository);
  const [sel, setSel] = useState<string[]>(["cfo_virtual", "vendedor", "benchmark", "collector", "customer_success"]);
  const [topic, setTopic] = useState("");
  const toggle = (c: string) => setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [b.msgs, b.busy]);
  const ask = (q: string) => { if (!b.busy && q.trim() && sel.length) { setTopic(q.trim()); void b.run(q.trim(), sel); } };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-border px-4 py-2">
        <div className="text-sm font-bold text-foreground">🧩 Mesa Colectiva</div>
        <div className="mt-1 flex flex-wrap gap-1">
          {AGENTS.map((c) => <button key={c} type="button" onClick={() => toggle(c)} disabled={b.busy}
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${sel.includes(c) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"} disabled:opacity-50`}>{agentMeta(c).label}</button>)}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5">
          {b.msgs.length === 0 && !b.busy && <p className="text-sm text-muted-foreground">Preguntale a la mesa abajo: los agentes que elegiste arriba colaboran — aportan con dato real, se preguntan entre sí y el COO sintetiza.</p>}
          {topic && <div className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap rounded-lg border border-foreground bg-background px-3 py-2 text-sm text-foreground">{topic}</div></div>}
          {b.msgs.map((m, i) => <div key={i} className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm">
            <div className="mb-1 text-xs font-bold text-foreground">{KIND[m.kind] ?? "•"} {agentMeta(m.author_agent).label}
              {m.to_agent ? <span className="text-muted-foreground"> → {agentMeta(m.to_agent).label}</span> : null}
              <span className="ml-1 font-normal text-muted-foreground">· ronda {m.round}</span></div>
            <p className="whitespace-pre-wrap text-foreground">{m.text}</p>
          </div>)}
          {b.busy && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Pensando… {b.progress}</p>}
          <div ref={end} />
        </div>
      </div>
      <AgentComposer busy={b.busy} onSend={(x) => ask(x)} onNewChat={() => setTopic("")}
        artifactCapable={false} searchCapable={false} agentCode="mesa_colectiva" agentName="Mesa Colectiva" />
    </div>
  );
}
