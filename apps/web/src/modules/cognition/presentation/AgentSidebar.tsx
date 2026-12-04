import { useState, type ComponentProps } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent, AgentMesa } from "@cognition/domain/agent-catalog.types";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";
import { MESA_LABEL, MESA_LABEL_EN } from "@cognition/domain/agent-catalog.types";
import { AgentListItem } from "@cognition/presentation/AgentListItem";
import { AgentThreads } from "@cognition/presentation/AgentThreads";
import { AgentCatalogLink } from "@cognition/presentation/AgentCatalogLink";

const MESAS: AgentMesa[] = ["finanzas_fiscal", "comercial", "operaciones", "compliance", "inteligencia"];
// Ejecutivos: COO + CFO van FUERA de las mesas, fijos arriba (acceso rápido de manejo). Ver #173/#176.
const EXECUTIVES = ["coo_virtual", "cfo_virtual"];

// Sidebar: ejecutivos arriba + mesas en acordeón (una abierta a la vez = menos ruido). Clic en mesa la
// despliega; el agente activo seleccionado despliega sus hilos y carpetas.
export function AgentSidebar({ agents, active, selected, open, sessions, folders, session,
  onPick, onResume, onNew, onRename, onDelete, onCreateFolder, onMove, onPin, onBoard, boardActive, boardThreads }: {
  agents: readonly CatalogAgent[]; active: Set<string>; selected: string; open: boolean;
  sessions: readonly AgentSession[]; folders: readonly AgentFolder[]; session: string | null;
  onPick: (code: string) => void; onResume: (id: string) => void; onNew: () => void;
  onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
  onCreateFolder: (name: string) => void; onMove: (id: string, f: string | null) => void;
  onPin: (id: string, pinned: boolean) => void; onBoard: () => void; boardActive: boolean;
  boardThreads: ComponentProps<typeof AgentThreads>; // hilos + carpetas de la Mesa Colectiva
}) {
  const { locale } = useI18n();
  const mesaLabel = (m: AgentMesa) => (locale === "en" ? MESA_LABEL_EN[m] : MESA_LABEL[m]);
  const selMesa = selected && !EXECUTIVES.includes(selected) ? agents.find((a) => a.code === selected)?.mesa ?? null : null;
  const [openMesa, setOpenMesa] = useState<AgentMesa | null>(selMesa);
  const execs = EXECUTIVES.map((c) => agents.find((a) => a.code === c)).filter((a): a is CatalogAgent => !!a);
  // Hilos/carpetas del agente: se abren/cierran con el clic (toggle). Clic en otro agente lo selecciona y abre.
  const [openAgent, setOpenAgent] = useState<string | null>(selected || null);
  const clickAgent = (code: string) => {
    if (openAgent === code) { setOpenAgent(null); return; }   // abierto → cerrar (sin tocar el chat)
    if (selected === code) { setOpenAgent(code); return; }    // ya seleccionado pero cerrado → solo abrir
    onPick(code); setOpenAgent(code);                         // otro agente → seleccionar + abrir
  };
  const threads = (a: CatalogAgent) => openAgent === a.code && active.has(a.code) && (
    <AgentThreads sessions={sessions} folders={folders} current={session} onResume={onResume}
      onNew={onNew} onRename={onRename} onDelete={onDelete} onCreateFolder={onCreateFolder} onMove={onMove} onPin={onPin} />);
  const row = (a: CatalogAgent) => (
    <div key={a.code}>
      <AgentListItem agent={a} active={active.has(a.code)} selected={selected === a.code} onSelect={() => clickAgent(a.code)} />
      {threads(a)}
    </div>);
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-sidebar-background transition-all duration-200 ${open ? "w-64 border-r border-border" : "w-0"}`}>
      {open && <>
        {execs.length > 0 && <div className="py-1">{execs.map(row)}</div>}
        <button type="button" onClick={onBoard}
          className={`flex w-full items-center gap-1.5 border-y border-border px-3 py-2 text-xs font-bold ${boardActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
          {locale === "en" ? "Collective Board" : "Mesa Colectiva"}</button>
        {boardActive && <AgentThreads {...boardThreads} />}
        {MESAS.map((m) => {
          const items = agents.filter((a) => a.mesa === m && !EXECUTIVES.includes(a.code));
          if (items.length === 0) return null;
          const isOpen = openMesa === m;
          return (
            <div key={m}>
              <button type="button" onClick={() => setOpenMesa(isOpen ? null : m)}
                className="flex w-full items-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground hover:bg-secondary hover:text-foreground">
                {isOpen ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />}
                <span className="truncate">{mesaLabel(m)}</span>
                <span className="ml-auto text-muted-foreground/50">{items.length}</span>
              </button>
              {isOpen && <div className="pb-1">{items.map(row)}</div>}
            </div>
          );
        })}
        <AgentCatalogLink />
      </>}
    </aside>
  );
}
