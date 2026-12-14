import { useMemo, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSuperAdmin } from "@shared/hooks/useSuperAdmin";
import { useOfficialForms } from "@documents/application/useOfficialForms.hook";
import { supabaseOfficialFormsRepository } from "@documents/infrastructure/supabase-official-forms.repository";
import { OfficialFormsTable } from "@documents/presentation/OfficialFormsTable";
import { OfficialFormEditor } from "@documents/presentation/OfficialFormEditor";
import { FormLinesEditor } from "@documents/presentation/FormLinesEditor";
import type { OfficialForm, OfficialFormInput } from "@documents/domain/official-form.types";

export const Route = createFileRoute("/_authenticated/official-forms")({ component: OfficialFormsPage });

function OfficialFormsPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const { isSuperAdmin } = useSuperAdmin();
  const m = useOfficialForms(supabaseOfficialFormsRepository);
  const [jur, setJur] = useState("");
  const [editing, setEditing] = useState<OfficialForm | null>(null);
  const [creating, setCreating] = useState(false);
  const [struct, setStruct] = useState<OfficialForm | null>(null);
  const jurisdictions = useMemo(() => [...new Set(m.list.map((f) => f.jurisdiction))], [m.list]);
  if (!can("documents", "view")) return <Navigate to="/dashboard" />;
  const rows = jur ? m.list.filter((f) => f.jurisdiction === jur) : m.list;
  const onSave = (f: OfficialFormInput) => { void m.save(f); setEditing(null); setCreating(false); };
  const fld = "rounded-lg border border-border bg-background p-2 text-sm";
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("officialForms")}</h1>
          <p className="text-xs text-muted-foreground">{t("officialFormsSubtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={jur} onChange={(e) => setJur(e.target.value)} className={fld}>
            <option value="">{t("allTypes")}</option>{jurisdictions.map((j) => <option key={j} value={j}>{j}</option>)}</select>
          {isSuperAdmin && <button type="button" onClick={() => setCreating(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> {t("newForm")}</button>}
        </div>
      </div>
      {m.loading
        ? <p className="text-sm text-muted-foreground">…</p>
        : <OfficialFormsTable rows={rows} canManage={isSuperAdmin} onEdit={setEditing} onDelete={(id) => void m.remove(id)} onStructure={setStruct} />}
      {(creating || editing) && <OfficialFormEditor initial={editing} onSave={onSave} onClose={() => { setEditing(null); setCreating(false); }} />}
      {struct?.code && <FormLinesEditor formCode={struct.code} formName={struct.name} onClose={() => setStruct(null)} />}
    </div>
  );
}
