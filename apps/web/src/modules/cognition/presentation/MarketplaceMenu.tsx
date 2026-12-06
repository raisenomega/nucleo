import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent, AgentMesa } from "@cognition/domain/agent-catalog.types";
import { MESA_LABEL, MESA_LABEL_EN } from "@cognition/domain/agent-catalog.types";

const MESAS: AgentMesa[] = ["finanzas_fiscal", "comercial", "operaciones", "compliance", "inteligencia"];

// Drawer izquierdo del marketplace: acordeón de mesas (una abierta a la vez) con los agentes de cada una.
// Mismo comportamiento que el sidebar de /agentes, pero fondo blanco; clic en agente hace scroll a su ficha.
export function MarketplaceMenu({ agents, open, selected, onPick }: {
  agents: readonly CatalogAgent[]; open: boolean; selected: string; onPick: (code: string) => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const label = (m: AgentMesa) => (en ? MESA_LABEL_EN : MESA_LABEL)[m];
  const [openMesa, setOpenMesa] = useState<AgentMesa | null>("finanzas_fiscal");
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-white transition-all duration-200 ${open ? "w-64 border-r" : "w-0"}`}>
      {open && MESAS.map((m) => {
        const items = agents.filter((a) => a.mesa === m);
        if (items.length === 0) return null;
        const isOpen = openMesa === m;
        return (
          <div key={m}>
            <button type="button" onClick={() => setOpenMesa(isOpen ? null : m)}
              className="flex w-full items-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900">
              {isOpen ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />}
              <span className="truncate">{label(m)}</span>
              <span className="ml-auto text-neutral-300">{items.length}</span>
            </button>
            {isOpen && <div className="pb-1">{items.map((a) => (
              <button key={a.code} type="button" onClick={() => onPick(a.code)}
                className={`block w-full truncate px-3 py-1.5 text-left text-sm hover:bg-neutral-50 ${selected === a.code ? "font-bold text-amber-600" : "text-neutral-700"}`}>
                {en ? a.nameEn : a.name}
              </button>
            ))}</div>}
          </div>
        );
      })}
    </aside>
  );
}
