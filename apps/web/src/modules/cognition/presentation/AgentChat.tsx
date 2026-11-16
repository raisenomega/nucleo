import { useEffect, useRef } from "react";
import { AlertTriangle, BarChart3 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";
import { useAgentChat } from "@cognition/application/useAgentChat.hook";
import { useAgentReport } from "@cognition/application/useAgentReport.hook";
import { useAgentReportPersist } from "@cognition/application/useAgentReportPersist.hook";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";
import { supabaseAgentReportRepository } from "@cognition/infrastructure/supabase-agent-report.repository";
import { canArtifact, canWebSearch, parseArtifact } from "@cognition/domain/agent-artifacts";
import type { Artifact } from "@cognition/domain/agent-artifacts";
import { AGENT_META } from "@cognition/domain/agent-meta";
import { AgentReply } from "@cognition/presentation/AgentReply";
import { AgentComposer } from "@cognition/presentation/AgentComposer";
import { AgentReportInline } from "@cognition/presentation/AgentReportInline";
import { AgentReportMessage } from "@cognition/presentation/AgentReportMessage";

const SEE: Record<string, TranslationKey> = { chart: "agSeeChart", chart3d: "agSeeChart3d", metrics: "agSeeMetrics", table: "agSeeTable", report: "agSeeReport" };
const ALL_MESAS = [...new Set(Object.values(AGENT_META).map((m) => m.mesa))];
// El COO (orquestador sin datos propios) NO corre como mesa de datos en el informe: su aporte es el
// cierre (report:"close", cruza todas las mesas). Si corre como mesa, intenta ask_agent y degrada. Ver #173.
const ALL_AGENTS = Object.entries(AGENT_META).filter(([code]) => code !== "coo_virtual").map(([code, m]) => ({ agent_code: code, mesa: m.mesa }));

// Chat: respuesta + 👍/👎 + artifact al panel derecho. El COO (ceo/superadmin) tiene los chips de Informe.
export function AgentChat({ agentCode, agentName, sessionId, onSession, onNewChat, onArtifact }: {
  agentCode: string; agentName: string; sessionId: string | null; onSession: (id: string) => void; onNewChat: () => void; onArtifact: (a: Artifact) => void;
}) {
  const { t, locale } = useI18n();
  const { session } = useSession();
  const { msgs, busy, error, send, setFeedback, reload } = useAgentChat(supabaseAgentChatRepository, agentCode, sessionId, onSession);
  const rep = useAgentReport(supabaseAgentReportRepository);
  const dismissed = useAgentReportPersist(supabaseAgentReportRepository, rep.job, sessionId, onSession, reload);
  const canReport = agentCode === "coo_virtual" && (session?.role === "ceo" || session?.role === "superadmin");
  const end = useRef<HTMLDivElement>(null);
  const lastArt = useRef<string | null>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy, rep.job]);
  useEffect(() => {
    const last = [...msgs].reverse().find((m) => m.role === "assistant" && !m.report);
    if (!last?.id || last.id === lastArt.current) return;
    lastArt.current = last.id;
    const { artifact } = parseArtifact(last.content);
    if (artifact) onArtifact(artifact);
  }, [msgs, onArtifact]);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5">
          {msgs.length === 0 && !rep.job && <p className="text-sm text-muted-foreground">{t("agStartConversation")}</p>}
          {msgs.map((m, i) => {
            if (m.role === "user") return <div key={i} className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap rounded-lg border border-foreground bg-background px-3 py-2 text-sm text-foreground">{m.content}</div></div>;
            if (m.report) return <AgentReportMessage key={i} title="Informe de Junta" md={m.content} />;
            const { artifact, text } = parseArtifact(m.content);
            return (
              <div key={i} className="space-y-2">
                <AgentReply m={{ ...m, content: text }} onFeedback={(v) => { if (m.id) setFeedback(m.id, v); }} />
                {artifact && <button type="button" onClick={() => onArtifact(artifact)} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"><BarChart3 className="h-3.5 w-3.5 text-accent" /> {t(SEE[artifact.kind] ?? "agSee")}</button>}
              </div>
            );
          })}
          {rep.job && !dismissed && <AgentReportInline job={rep.job} running={rep.running} elapsed={rep.elapsed} />}
          {busy && <p className="text-xs text-muted-foreground">{t("agThinking")}</p>}
          {error !== "" && <div className="flex items-start gap-2 rounded-lg border border-destructive bg-card px-3 py-2 text-xs text-destructive"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{error}</span></div>}
          <div ref={end} />
        </div>
      </div>
      <AgentComposer busy={busy || rep.running} onSend={(x, doc, mode, search) => void send(x, doc, mode, search, locale)}
        onReport={canReport ? ((p) => void rep.launch(p.label, ALL_MESAS, ALL_AGENTS, p.count, p.period, p.periodLabel)) : undefined}
        onNewChat={onNewChat} artifactCapable={canArtifact(agentCode)} searchCapable={canWebSearch(agentCode)} agentCode={agentCode} agentName={agentName} />
    </div>
  );
}
