import { useState } from "react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";

export type Person = Record<string, string | undefined> & { person_role: string };
const BASE: { k: string; label: TranslationKey }[] = [
  { k: "full_name", label: "pFullName" }, { k: "title", label: "pTitle" }, { k: "id_number", label: "pIdNumber" },
  { k: "email", label: "pEmail" }, { k: "phone", label: "pPhone" }, { k: "address", label: "pAddress" }, { k: "notes", label: "pNotes" },
];

// Editor de una persona de la jerarquía corporativa. dueño/socio también capturan % de participación.
export function PersonEditor({ person, onDone, onCancel }: { person: Person; onDone: () => void; onCancel: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const [p, setP] = useState<Person>(person);
  const [saving, setSaving] = useState(false);
  const owns = p.person_role === "dueno" || p.person_role === "socio";
  const fields = owns ? [...BASE, { k: "ownership_pct", label: "pOwnership" as TranslationKey }] : BASE;
  const set = (k: string, v: string) => setP((x) => ({ ...x, [k]: v }));
  async function save() {
    if (!p.full_name?.trim()) { toast.error(t("pFullNameReq")); return; }
    setSaving(true);
    const { error } = await supabase.rpc("upsert_company_person", { p });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved")); onDone();
  }
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  return (
    <div className="space-y-2 rounded-lg border border-border bg-background p-3">
      {fields.map((f) => (
        <label key={f.k} className="block space-y-1"><span className="text-xs font-bold text-muted-foreground">{t(f.label)}</span>
          <input value={p[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} className={fld} /></label>
      ))}
      <div className="flex gap-2 pt-1">
        <button type="button" disabled={saving} onClick={() => void save()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{t("save")}</button>
        <button type="button" onClick={onCancel} className="rounded-lg bg-muted px-3 py-1.5 text-xs font-bold text-muted-foreground">{t("cancel")}</button>
      </div>
    </div>
  );
}
