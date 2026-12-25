import { useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { useSession } from "@shared/providers/SessionProvider";
import { Spinner } from "@shared/components/loading/Spinner";
import { EmptyState } from "@shared/components/loading/EmptyState";
import { isReady, isLoading } from "@shared/types/fetch-state.types";
import { useServicePages } from "@landing/application/useServicePages.hook";
import { useServicePageActions } from "@landing/application/useServicePageActions.hook";
import { supabaseServicePagesRepository } from "@landing/infrastructure/supabase-service-pages.repository";
import { ServicePageRow } from "@landing/presentation/service-pages-admin/ServicePageRow";
import { ServicePageCreateModal } from "@landing/presentation/service-pages-admin/ServicePageCreateModal";
import type { SpResult } from "@landing/domain/service-page-admin.types";

// Gestión de páginas de servicio reusable (lista + buscar + crear/editar/duplicar/activar/eliminar). La usan la ruta
// /settings/landing/service-pages (editar navega al $id) y el composer (onEdit → editor en el MISMO modal, sin navegar).
export function ServicePagesManager({ heading, onEdit }: { heading?: ReactNode; onEdit?: (id: string) => void }) {
  const { t } = useI18n(); const toast = useToast(); const nav = useNavigate();
  const { session } = useSession();
  const { state, reload } = useServicePages(supabaseServicePagesRepository);
  const a = useServicePageActions(supabaseServicePagesRepository);
  const [creating, setCreating] = useState(false); const [q, setQ] = useState("");
  const tid = session?.tenantId ?? "";
  const open = (id: string) => { if (onEdit) onEdit(id); else void nav({ to: "/settings/landing/service-pages/$id", params: { id } }); };
  async function onCreate(slug: string, es: string, en: string, sub: string) {
    const r = await a.create(tid, slug, es, en, sub); if (r.ok && r.id) { setCreating(false); open(r.id); } else toast.error(t("spErr"));
  }
  async function onAction(p: Promise<SpResult>) { const r = await p; if (r.ok) { toast.success(t("saved")); reload(); } else toast.error(t("spErr")); }
  const rows = isReady(state) ? state.data.filter((p) => `${p.slug} ${String(p.hero.title_es ?? "")}`.toLowerCase().includes(q.toLowerCase())) : [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {heading ?? <span />}
        <button type="button" onClick={() => setCreating(true)} className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" />{t("spCreate")}</button>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="w-full rounded-lg border border-border bg-background p-2 text-sm md:max-w-sm" />
      {isLoading(state) && <div className="py-16"><Spinner /></div>}
      {isReady(state) && rows.length === 0 && <EmptyState title={t("spEmptyTitle")} description={t("spEmptyDesc")} />}
      <div className="space-y-2">
        {rows.map((p) => <ServicePageRow key={p.id} page={p} onEdit={() => open(p.id)}
          onDuplicate={() => void onAction(a.duplicate(tid, p.id))} onToggle={() => void onAction(a.toggleActive(p.id, !p.isActive))} onDelete={() => void onAction(a.remove(p.id))} />)}
      </div>
      {creating && <ServicePageCreateModal onCreate={onCreate} onClose={() => setCreating(false)} />}
    </div>
  );
}
