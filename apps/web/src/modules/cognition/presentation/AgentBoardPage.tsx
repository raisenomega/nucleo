import { useEffect, useRef, useState } from "react";
import { Loader2, PanelLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";
import { useAgentBoard } from "@cognition/application/useAgentBoard.hook";
import { supabaseAgentReportRepository } from "@cognition/infrastructure/supabase-agent-report.repository";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";
import { AGENT_META } from "@cognition/domain/agent-meta";
import { boardContribMd, boardFullDoc } from "@cognition/domain/agent-board-doc";
import { agentPhoto } from "@cognition/presentation/agent-photo";
import { AgentBoardChips } from "@cognition/presentation/AgentBoardChips";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { AgentReportMessage } from "@cognition/presentation/AgentReportMessage";
import { AgentBoardJudge } from "@cognition/presentation/AgentBoardJudge";
import { AgentComposer } from "@cognition/presentation/AgentComposer";

const AGENTS = Object.keys(AGENT_META).filter((c) => c !== "coo_virtual");
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Mesa Colectiva (pizarrón A2A) — consistente con el chat: documento fluido, línea de tiempo por turno,
// cierre del COO imprimible, e HILOS REABRIBLES (sessionId) con la misma UX de sesiones que los agentes.
export function AgentBoardPage({ onToggle, sessionId, nonce, onNew, onSaved }: {
  onToggle: () => void; sessionId: string | null; nonce: number; onNew: () => void; onSaved: (id: string) => void;
}) {
  const { locale, t } = useI18n();
  const en = locale === "en";
  const { session } = useSession();
  const canJudge = session?.role === "ceo" || session?.role === "superadmin"; // COO-Juez = solo-dueño
  const b = useAgentBoard(supabaseAgentReportRepository, supabaseAgentChatRepository, onSaved);
  const { openSession, reset } = b;
  const [sel, setSel] = useState<string[]>(["cfo_virtual", "vendedor", "benchmark", "collector", "customer_success"]);
  const [topic, setTopic] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (sessionId) void openSession(sessionId); else { reset(); setTopic(""); } }, [sessionId, nonce, openSession, reset]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [b.msgs, b.busy, b.cooMd, b.saved]);
  const toggle = (c: string) => setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const ask = (q: string) => { if (!b.busy && q.trim() && sel.length) { setTopic(q.trim()); void b.run(q.trim(), sel, locale, canJudge); } };
  const title = en ? "Collective Board" : "Mesa Colectiva";
  const shownTopic = b.saved.doc ? b.saved.topic : topic;
  const contrib = boardContribMd(b.msgs);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-2">
        <button type="button" onClick={onToggle} title={t("agSidebar")} className="rounded p-1 text-muted-foreground hover:bg-secondary"><PanelLeft className="h-5 w-5" /></button>
        <img src={agentPhoto("mesa_colectiva")} alt="" className="h-9 w-9 rounded-full object-cover" />
        <div className="min-w-0">
          <div className="font-display text-base font-bold leading-tight text-foreground">{title}</div>
          <div className="truncate text-xs text-muted-foreground">{en ? "Cross-agent collaboration · the COO closes" : "Colaboración entre agentes · el COO cierra"}</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5">
          <AgentBoardChips codes={AGENTS} selected={sel} turn={b.turn} busy={b.busy} onToggle={toggle} />
          {!shownTopic && !b.busy && <p className="text-sm text-muted-foreground">{en ? "Ask the table below: the agents you pick collaborate — each adds real data, they question each other, and the COO closes with a summary." : "Preguntale a la mesa abajo: los agentes que elegís colaboran — cada uno aporta con dato real, se preguntan entre sí y el COO cierra con un resumen."}</p>}
          {shownTopic && <div className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap rounded-lg border border-foreground bg-background px-3 py-2 text-sm text-foreground">{shownTopic}</div></div>}
          {b.saved.doc
            ? <AgentReportMessage title={`${title} — ${b.saved.topic}`} md={b.saved.doc} />
            : b.cooMd ? <AgentReportMessage title={`${title} — ${topic}`} md={boardFullDoc(b.msgs, b.cooMd, en)} />
            : contrib ? <AgentReportRender md={contrib} /> : null}
          {canJudge && b.judge && <AgentBoardJudge raw={b.judge} en={en} />}
          {b.busy && <div className="flex items-center gap-2 text-sm text-foreground"><Loader2 className="h-4 w-4 animate-spin text-accent" /><span className="font-bold">{en ? "The table is working…" : "La mesa está trabajando…"}</span>{b.progress && <span className="text-xs text-muted-foreground">{b.progress}</span>}<span className="ml-auto tabular-nums text-muted-foreground">{fmt(b.elapsed)}</span></div>}
          <div ref={end} />
        </div>
      </div>
      <AgentComposer busy={b.busy} onSend={(x) => ask(x)} onNewChat={onNew}
        artifactCapable={false} searchCapable={false} agentCode="mesa_colectiva" agentName={title} />
    </div>
  );
}
