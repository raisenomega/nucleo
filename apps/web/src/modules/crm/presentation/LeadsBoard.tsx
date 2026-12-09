import { useMemo, useState } from "react";
import { Table, LayoutGrid } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SmartSearch } from "@shared/components/SmartSearch";
import { LeadTable } from "@crm/presentation/LeadTable";
import { LeadKanban } from "@crm/presentation/LeadKanban";
import type { Lead } from "@crm/domain/lead.types";

// Vista DUAL de /leads: toggle Tabla | Pipeline + búsqueda inteligente por cliente (filtra ambas vistas).
export function LeadsBoard({ leads, onView, onEdit, onDelete, onMove }: {
  leads: Lead[]; onView: (id: string) => void; onEdit?: (id: string) => void;
  onDelete?: (id: string) => void; onMove: (lead: Lead, status: string) => void;
}) {
  const { t } = useI18n();
  const [view, setView] = useState<"table" | "kanban">("table");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? leads.filter((l) => `${l.contactName} ${l.phone} ${l.email}`.toLowerCase().includes(s)) : leads;
  }, [leads, q]);
  const tab = (v: "table" | "kanban", Icon: LucideIcon, label: string) => (
    <button type="button" onClick={() => setView(v)}
      className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-bold ${view === v ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
      <Icon className="h-4 w-4" />{label}</button>
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {tab("table", Table, "Tabla")}{tab("kanban", LayoutGrid, "Pipeline")}
        <SmartSearch value={q} onChange={setQ} placeholder={t("searchClient")} className="flex-1 sm:max-w-xs" />
      </div>
      {view === "table"
        ? <LeadTable rows={shown} onView={onView} onEdit={onEdit} onDelete={onDelete} />
        : <LeadKanban leads={shown} onCardClick={onView} onMove={onMove} />}
    </div>
  );
}
