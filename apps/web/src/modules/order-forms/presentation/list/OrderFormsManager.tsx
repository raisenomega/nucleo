import { useState, type ReactNode } from "react";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useToast } from "@shared/providers/toast-context";
import { useSession } from "@shared/providers/SessionProvider";
import { Spinner } from "@shared/components/loading/Spinner";
import { EmptyState } from "@shared/components/loading/EmptyState";
import { FileInput } from "lucide-react";
import { isReady, isLoading } from "@shared/types/fetch-state.types";
import { useOrderForms } from "@order-forms/application/useOrderForms.hook";
import { useOrderFormActions } from "@order-forms/application/useOrderFormActions.hook";
import { supabaseOrderFormsRepository } from "@order-forms/infrastructure/supabase-order-forms.repository";
import { OrderFormRow } from "@order-forms/presentation/list/OrderFormRow";
import { OrderFormCreateModal } from "@order-forms/presentation/list/OrderFormCreateModal";
import { DependencyWarningModal } from "@order-forms/presentation/DependencyWarningModal";
import { depCount, type FormDeps } from "@order-forms/domain/order-form.types";
import { templateToFields } from "@order-forms/application/template-to-fields";
import type { FormTemplate } from "@order-forms/domain/form-template.types";

// Gestión de formularios reusable (lista + crear/plantilla/duplicar/eliminar/default + búsqueda). La usan la ruta
// /settings/landing/order-forms y el composer por-estilo (fila "Formularios"). onOpen override la navegación al editor.
export function OrderFormsManager({ heading, onOpen }: { heading?: ReactNode; onOpen?: (id: string) => void }) {
  const { t } = useI18n(); const { can } = useModuleAccess(); const toast = useToast(); const nav = useNavigate();
  const { session } = useSession();
  const { state, reload } = useOrderForms(supabaseOrderFormsRepository);
  const a = useOrderFormActions(supabaseOrderFormsRepository);
  const [creating, setCreating] = useState(false); const [q, setQ] = useState(""); const [deps, setDeps] = useState<FormDeps | null>(null);
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  const open = onOpen ?? ((id: string) => void nav({ to: "/settings/landing/order-forms/$formId", params: { formId: id } }));
  const tid = session?.tenantId ?? "";
  async function doCreate(name: string, desc: string, tpl: FormTemplate | null) {
    const id = await a.create(tid, name, desc); if (!id) { toast.error(t("ofErr")); return; }
    if (tpl) await a.saveFields(tid, id, templateToFields(tpl), []); open(id);
  }
  async function doDup(id: string) { const nid = await a.duplicate(tid, id); if (nid) { toast.success(t("saved")); open(nid); } }
  async function doDel(id: string) {
    const d = await a.dependencies(id); if (depCount(d) > 0) { setDeps(d); return; }
    if (window.confirm(t("ofDeleteConfirm"))) { const r = await a.remove(id); if (r.ok) { toast.success(t("saved")); reload(); } else toast.error(r.error); }
  }
  async function doDef(id: string) { const r = await a.setDefault(id); if (r.ok) { toast.success(t("saved")); reload(); } else toast.error(r.error); }
  const forms = isReady(state) ? state.data.filter((f) => f.name.toLowerCase().includes(q.toLowerCase())) : [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {heading ?? <span />}
        <button type="button" onClick={() => setCreating(true)} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">{t("ofCreate")}</button>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="w-full rounded-lg border border-border bg-background p-2 text-sm md:max-w-xs" />
      {isLoading(state) && <div className="py-12"><Spinner /></div>}
      {isReady(state) && (forms.length ? (
        <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full">
          <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground"><tr>
            <th className="p-3 font-medium">{t("ofName")}</th><th className="p-3 font-medium">{t("ofFields")}</th><th className="p-3 font-medium">{t("ofCreatedAt")}</th><th className="p-3" /></tr></thead>
          <tbody>{forms.map((f) => <OrderFormRow key={f.id} form={f} onEdit={() => open(f.id)} onDuplicate={() => void doDup(f.id)} onDefault={() => void doDef(f.id)} onDelete={() => void doDel(f.id)} />)}</tbody>
        </table></div>
      ) : <EmptyState icon={FileInput} title={t("ofEmptyTitle")} description={t("ofEmptyDesc")} />)}
      {creating && <OrderFormCreateModal busy={a.busy} onCreate={(n, d, tpl) => void doCreate(n, d, tpl)} onClose={() => setCreating(false)} />}
      {deps && <DependencyWarningModal deps={deps} onClose={() => setDeps(null)} />}
    </div>
  );
}
