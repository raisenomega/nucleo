import { useMemo, useState } from "react";
import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { useAgentSessions } from "@cognition/application/useAgentSessions.hook";
import { useLastAgentSession } from "@cognition/application/useLastAgentSession.hook";
import { useBoardThreads } from "@cognition/application/useBoardThreads.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { supabaseAgentChatRepository as chat } from "@cognition/infrastructure/supabase-agent-chat.repository";
import type { Artifact } from "@cognition/domain/agent-artifacts";
import { AgentSidebar } from "@cognition/presentation/AgentSidebar";
import { AgentCenterDetail } from "@cognition/presentation/AgentCenterDetail";
import { AgentBoardPage } from "@cognition/presentation/AgentBoardPage";
import { AgentContextBar } from "@cognition/presentation/AgentContextBar";
import { AgentArtifactPanel } from "@cognition/presentation/AgentArtifactPanel";

// Agent Center estilo claude.ai: sidebar + chat + (panel de artifact a la derecha | barra de contexto).
export function AgentCenterPage() {
  const { t } = useI18n();
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const [sel, setSel] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const [ctx, setCtx] = useState(false);
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [nonce, setNonce] = useState(0); // fuerza remontar el chat aunque ya esté en "nuevo" (sessionId null)
  const [board, setBoard] = useState(false); // Mesa Colectiva (pizarrón A2A) en el área principal
  const selected = useMemo(() => agents.find((a) => a.code === sel) ?? agents[0], [agents, sel]);
  const code = selected?.code ?? "";
  const { sessions, folders, loadedCode, refresh } = useAgentSessions(chat, code);
  useLastAgentSession(code, loadedCode, sessions, sessionId, setSessionId); // auto-reabrir la última sesión por agente
  const pick = (c: string) => { setSel(c); setBoard(false); setSessionId(null); setArtifact(null); };
  const openBoard = () => { setBoard(true); setArtifact(null); };
  const newChat = () => { setSessionId(null); setNonce((n) => n + 1); }; // "+ Nuevo chat" SIEMPRE abre uno nuevo
  const onSession = (id: string) => { setSessionId(id); refresh(); };
  const rename = (id: string, title: string) => { void chat.renameSession(id, title).then(refresh); };
  const del = (id: string) => { void chat.deleteSession(id).then(() => { if (sessionId === id) setSessionId(null); refresh(); }); };
  const createFolder = (name: string) => { void chat.createFolder(code, name).then(refresh); };
  const move = (id: string, folderId: string | null) => { void chat.moveSession(id, folderId).then(refresh); };
  const pin = (id: string, pinned: boolean) => { void chat.togglePin(id, pinned).then(refresh); };
  const bt = useBoardThreads(chat); // hilos + carpetas de la Mesa Colectiva (misma UX que un agente)
  const openBoardSession = (id: string) => { bt.resume(id); setBoard(true); setArtifact(null); };
  const boardThreads = { sessions: bt.sessions, folders: bt.folders, current: bt.session, onResume: openBoardSession, onNew: () => { bt.neu(); setBoard(true); }, onRename: bt.rename, onDelete: bt.del, onCreateFolder: bt.createFolder, onMove: bt.move, onPin: bt.pin };
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden">
      <AgentSidebar agents={agents} active={active} selected={code} open={open} sessions={sessions} folders={folders}
        session={sessionId} onPick={pick} onResume={setSessionId} onNew={newChat}
        onRename={rename} onDelete={del} onCreateFolder={createFolder} onMove={move} onPin={pin}
        onBoard={openBoard} boardActive={board} boardThreads={boardThreads} />
      {!(artifact && expanded) && (
        <div className="min-w-0 flex-1 bg-card">
          {/* La Mesa Colectiva queda MONTADA (oculta) para que su hilo NO se borre al cambiar de pestaña. */}
          <div className={board ? "h-full" : "hidden"}><AgentBoardPage onToggle={() => setOpen((v) => !v)} sessionId={bt.session} nonce={bt.nonce} onNew={bt.neu} onSaved={bt.saved} /></div>
          {!board && (loading ? <p className="p-6 text-sm text-muted-foreground">…</p>
            : selected ? <AgentCenterDetail agent={selected} active={active.has(selected.code)} sessionId={sessionId} newNonce={nonce}
                onSession={onSession} onToggle={() => setOpen((v) => !v)} onToggleCtx={() => setCtx((v) => !v)}
                onNewChat={newChat} onArtifact={(a) => { setArtifact(a); setExpanded(false); }} />
            : <p className="p-6 text-sm text-muted-foreground">{t("agNoCatalog")}</p>)}
        </div>
      )}
      {artifact
        ? <AgentArtifactPanel artifact={artifact} expanded={expanded} onExpand={() => setExpanded((v) => !v)} onClose={() => setArtifact(null)} agentCode={selected?.code} mesa={selected?.mesa} />
        : (selected && <AgentContextBar agent={selected} open={ctx} />)}
    </div>
  );
}
