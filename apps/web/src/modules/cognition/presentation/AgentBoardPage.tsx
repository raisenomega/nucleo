import { useState } from "react";
import { Play } from "lucide-react";
import { useAgentBoard } from "@cognition/application/useAgentBoard.hook";
import { AGENT_META, agentMeta } from "@cognition/domain/agent-meta";

const AGENTS = Object.keys(AGENT_META).filter((c) => c !== "coo_virtual");
const KIND: Record<string, string> = { hallazgo: "💡", pregunta: "❓", respuesta: "↩️", sintesis: "🧭" };

// Mesa Colectiva (pizarrón A2A) — SOLO-DUEÑO: los agentes colaboran por rondas PLANAS sobre un tema.
export function AgentBoardPage() {
  const b = useAgentBoard();
  const [topic, setTopic] = useState("");
  const [sel, setSel] = useState<string[]>(["cfo_virtual", "vendedor", "benchmark", "collector", "customer_success"]);
  const toggle = (c: string) => setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">Mesa Colectiva (Pizarrón A2A)</h1>
        <p className="text-xs text-muted-foreground">Los agentes colaboran por rondas sobre un tema: aportan con dato real, se preguntan entre sí y el COO sintetiza. Comunicación colectiva sin reventar el Edge. Solo vos lo ves.</p>
      </div>
      <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Tema / pregunta (ej. ¿por qué bajaron las ventas este mes y qué hacemos?)"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      <div className="flex flex-wrap gap-1">
        {AGENTS.map((c) => <button key={c} type="button" onClick={() => toggle(c)} disabled={b.busy}
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${sel.includes(c) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"} disabled:opacity-50`}>{agentMeta(c).label}</button>)}
      </div>
      <button type="button" onClick={() => void b.run(topic, sel)} disabled={b.busy || !topic.trim() || !sel.length}
        className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        <Play className="h-4 w-4" /> {b.busy ? (b.progress || "Colaborando…") : `Convocar mesa (${sel.length})`}</button>
      <div className="space-y-2">
        {b.msgs.map((m, i) => <div key={i} className="rounded-lg border border-border bg-card p-3 text-sm">
          <div className="mb-1 text-xs font-bold text-foreground">{KIND[m.kind] ?? "•"} {agentMeta(m.author_agent).label}
            {m.to_agent ? <span className="text-muted-foreground"> → {agentMeta(m.to_agent).label}</span> : null}
            <span className="ml-1 font-normal text-muted-foreground">· ronda {m.round}</span></div>
          <p className="whitespace-pre-wrap text-foreground">{m.text}</p>
        </div>)}
      </div>
    </div>
  );
}
