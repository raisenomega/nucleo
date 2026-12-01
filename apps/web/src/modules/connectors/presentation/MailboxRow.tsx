import { useState } from "react";
import { Users, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { Mailbox, Employee } from "@connectors/application/useMailboxes.hook";

// Una fila de buzón: dirección + estado + asignar empleados (checkboxes) + borrar.
export function MailboxRow({ m, employees, loadAssignees, onAssign, onRemove }: {
  m: Mailbox; employees: Employee[];
  loadAssignees: (id: string) => Promise<string[]>;
  onAssign: (id: string, ids: string[]) => Promise<void>; onRemove: (id: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const toggle = async () => { if (!open) setSel(await loadAssignees(m.id)); setOpen(!open); };
  const flip = (id: string) => setSel((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const connected = m.status === "connected";
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{m.email}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${connected ? "bg-accent/15 text-accent" : "bg-secondary text-muted-foreground"}`}>{connected ? t("mbxConnected") : t("mbxPending")}</span>
        <button type="button" onClick={() => void toggle()} className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 text-xs font-bold text-foreground"><Users className="h-3.5 w-3.5" />{t("mbxAssign")}</button>
        <button type="button" onClick={() => { if (window.confirm(t("mbxDeleteConfirm"))) void onRemove(m.id); }} className="rounded-lg bg-secondary px-2 py-1 text-xs font-bold text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
      {open && (
        <div className="mt-2 space-y-1 border-t border-border pt-2">
          {employees.map((e) => (
            <label key={e.id} className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={sel.includes(e.id)} onChange={() => flip(e.id)} />{e.name}
            </label>
          ))}
          <button type="button" onClick={() => void onAssign(m.id, sel).then(() => setOpen(false))} className="mt-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">{t("saveBtn")}</button>
        </div>
      )}
    </div>
  );
}
