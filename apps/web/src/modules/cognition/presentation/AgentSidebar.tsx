import { useI18n } from "@shared/i18n";
import type { CatalogAgent, AgentMesa } from "@cognition/domain/agent-catalog.types";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";
import { MESA_LABEL, MESA_LABEL_EN } from "@cognition/domain/agent-catalog.types";
import { AgentListItem } from "@cognition/presentation/AgentListItem";
import { AgentThreads } from "@cognition/presentation/AgentThreads";

const MESAS: AgentMesa[] = ["finanzas_fiscal", "comercial", "operaciones", "compliance", "inteligencia"];

// Sidebar: agentes por mesa; el agente activo seleccionado despliega sus hilos y carpetas.
export function AgentSidebar({ agents, active, selected, open, sessions, folders, session,
  onPick, onResume, onNew, onRename, onDelete, onCreateFolder, onMove, onPin }: {
  agents: readonly CatalogAgent[]; active: Set<string>; selected: string; open: boolean;
  sessions: readonly AgentSession[]; folders: readonly AgentFolder[]; session: string | null;
  onPick: (code: string) => void; onResume: (id: string) => void; onNew: () => void;
  onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
  onCreateFolder: (name: string) => void; onMove: (id: string, f: string | null) => void;
  onPin: (id: string, pinned: boolean) => void;
}) {
  const { locale } = useI18n();
  const mesa = (m: AgentMesa) => (locale === "en" ? MESA_LABEL_EN[m] : MESA_LABEL[m]);
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-sidebar-background transition-all duration-200 ${open ? "w-64 border-r border-border" : "w-0"}`}>
      {open && MESAS.map((m) => {
        const items = agents.filter((a) => a.mesa === m);
        if (items.length === 0) return null;
        return (
          <div key={m} className="py-1">
            <p className="truncate px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{mesa(m)}</p>
            {items.map((a) => (
              <div key={a.code}>
                <AgentListItem agent={a} active={active.has(a.code)} selected={selected === a.code} onSelect={() => onPick(a.code)} />
                {selected === a.code && active.has(a.code) &&
                  <AgentThreads sessions={sessions} folders={folders} current={session} onResume={onResume}
                    onNew={onNew} onRename={onRename} onDelete={onDelete} onCreateFolder={onCreateFolder} onMove={onMove} onPin={onPin} />}
              </div>
            ))}
          </div>
        );
      })}
    </aside>
  );
}
