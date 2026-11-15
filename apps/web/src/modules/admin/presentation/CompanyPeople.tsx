import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";
import { PersonEditor, type Person } from "@admin/presentation/PersonEditor";

const ROLES = ["representante_legal", "dueno", "socio", "junta_ejecutiva", "asesor", "junta_consejo"] as const;

// Jerarquía corporativa por categoría (chips): reps legales, dueños, socios, junta ejecutiva, asesores, consejo.
export function CompanyPeople() {
  const { t } = useI18n();
  const toast = useToast();
  const [people, setPeople] = useState<Person[]>([]);
  const [role, setRole] = useState<string>(ROLES[0]);
  const [editing, setEditing] = useState<Person | null>(null);
  const load = () => void supabase.rpc("get_company_people").then(({ data }) => setPeople((data as Person[]) ?? []));
  useEffect(() => { load(); }, []);
  async function remove(id?: string) {
    if (!id || !window.confirm(t("confirmDelete"))) return;
    const { error } = await supabase.rpc("delete_company_person", { p_id: id });
    if (error) { toast.error(error.message); return; }
    toast.success(t("deleted")); load();
  }
  const count = (r: string) => people.filter((x) => x.person_role === r).length;
  const rows = people.filter((x) => x.person_role === role);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {ROLES.map((r) => (
          <button key={r} type="button" onClick={() => { setRole(r); setEditing(null); }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${role === r ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>
            {t(("role_" + r) as TranslationKey)}{count(r) > 0 ? ` · ${count(r)}` : ""}</button>
        ))}
      </div>
      {editing ? (
        <PersonEditor person={editing} onDone={() => { setEditing(null); load(); }} onCancel={() => setEditing(null)} />
      ) : (
        <div className="space-y-2">
          {rows.length === 0 && <p className="py-2 text-xs text-muted-foreground">{t("noPeopleYet")}</p>}
          {rows.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-2">
              <div className="min-w-0"><p className="truncate text-sm font-bold text-foreground">{p.full_name}</p>
                {(p.title || p.ownership_pct) && <p className="truncate text-xs text-muted-foreground">{[p.title, p.ownership_pct ? `${p.ownership_pct}%` : null].filter(Boolean).join(" · ")}</p>}</div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => setEditing(p)} className="rounded p-1.5 text-muted-foreground hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => void remove(p.id)} className="rounded p-1.5 text-destructive hover:bg-muted"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setEditing({ person_role: role })}
            className="flex items-center gap-1 rounded-lg border border-dashed border-border px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-muted">
            <Plus className="h-3.5 w-3.5" />{t("addPerson")}</button>
        </div>
      )}
    </div>
  );
}
