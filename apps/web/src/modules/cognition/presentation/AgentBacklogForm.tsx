import { useState } from "react";
import { X } from "lucide-react";
import type { BacklogInput } from "@cognition/domain/agent-backlog.types";

// Alta manual de una entrada de backlog (dueño). Los agentes la llenan solos vía log_agent_backlog.
export function AgentBacklogForm({ agents, onSave, onClose }: {
  agents: string[]; onSave: (i: BacklogInput) => void; onClose: () => void;
}) {
  const [f, setF] = useState<BacklogInput>({ agentCode: agents[0] ?? "", title: "", category: "bug", severity: "medium", scope: "platform" });
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
  const set = (k: keyof BacklogInput, v: string) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="no-scrollbar max-h-[88vh] w-full max-w-lg space-y-2 overflow-y-auto rounded-2xl border border-border bg-background p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="font-display font-bold text-foreground">Nueva entrada</h2>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button></div>
        <input className={fld} placeholder="Código de agente (p.ej. cfo_virtual)" value={f.agentCode} onChange={(e) => set("agentCode", e.target.value)} list="bk-agents" />
        <datalist id="bk-agents">{agents.map((a) => <option key={a} value={a} />)}</datalist>
        <input className={fld} placeholder="Título" value={f.title} onChange={(e) => set("title", e.target.value)} />
        <div className="flex gap-2">
          <select className={fld} value={f.category} onChange={(e) => set("category", e.target.value)}>
            {["bug", "gap", "anomaly", "data_quality", "tool_missing", "performance", "other"].map((c) => <option key={c} value={c}>{c}</option>)}</select>
          <select className={fld} value={f.severity} onChange={(e) => set("severity", e.target.value)}>
            {["low", "medium", "high"].map((s) => <option key={s} value={s}>{s}</option>)}</select>
          <select className={fld} value={f.scope} onChange={(e) => set("scope", e.target.value)}>
            {["platform", "tenant"].map((s) => <option key={s} value={s}>{s}</option>)}</select>
        </div>
        <input className={fld} placeholder="Qué hacía cuando lo detectó (tarea)" value={f.taskContext ?? ""} onChange={(e) => set("taskContext", e.target.value)} />
        <textarea className={fld} rows={2} placeholder="Qué encontró / lo que lo limitó" value={f.precedent ?? ""} onChange={(e) => set("precedent", e.target.value)} />
        <input className={fld} placeholder="Ubicación (tool/RPC/tabla/módulo)" value={f.location ?? ""} onChange={(e) => set("location", e.target.value)} />
        <textarea className={fld} rows={2} placeholder="Fix propuesto" value={f.proposedFix ?? ""} onChange={(e) => set("proposedFix", e.target.value)} />
        <input className={fld} placeholder="Lo que le gustaría tener / alcanzar" value={f.wish ?? ""} onChange={(e) => set("wish", e.target.value)} />
        <button type="button" disabled={!f.title || !f.agentCode} onClick={() => onSave(f)}
          className="w-full rounded-lg bg-primary p-2 text-sm font-bold text-primary-foreground disabled:opacity-50">Guardar</button>
      </div>
    </div>
  );
}
