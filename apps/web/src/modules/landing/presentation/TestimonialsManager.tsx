import { useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { Pagination } from "@shared/components/Pagination";
import { StarRating } from "@landing/presentation/StarRating";
import { useLandingTestimonials } from "@landing/application/useLandingTestimonials.hook";
import { supabaseLandingTestimonialsRepository } from "@landing/infrastructure/supabase-landing-testimonials.repository";
import { TestimonialModal } from "@landing/presentation/TestimonialModal";
import type { LandingTestimonial, TestimonialInput } from "@landing/domain/landing-testimonial.types";

// Gestión de testimonios reusable (lista + crear/editar/eliminar + paginación). La usan la ruta
// /settings/landing/testimonials y el composer por-estilo ("Gestionar" de Testimonios). DI de repo propia.
export function TestimonialsManager({ heading }: { heading?: ReactNode }) {
  const { t } = useI18n();
  const toast = useToast();
  const m = useLandingTestimonials(supabaseLandingTestimonialsRepository);
  const [editing, setEditing] = useState<LandingTestimonial | null>(null);
  const [creating, setCreating] = useState(false);
  const [page, setPage] = useState(1);
  async function del(id: string) { if (window.confirm(t("confirmDelete"))) { const r = await m.remove(id); if (!r.ok) toast.error(r.error); } }
  async function onSave(input: TestimonialInput) {
    const r = editing ? await m.update(editing.id, input) : await m.create(input);
    if (r.ok) { toast.success(t("saved")); setCreating(false); setEditing(null); } else toast.error(r.error);
  }
  const rows = m.list.slice((page - 1) * 12, page * 12);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {heading ?? <span />}
        <button type="button" onClick={() => setCreating(true)} className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" />{t("newTestimonial")}</button>
      </div>
      <div className="rounded-lg border border-border">
        {rows.map((x) => (
          <div key={x.id} onClick={() => setEditing(x)} className="flex cursor-pointer items-center gap-3 border-t border-border px-3 py-2 first:border-0 transition-colors hover:bg-secondary">
            <span className="flex-1 font-semibold">{x.clientName}{!x.isActive && <span className="ml-2 text-xs text-destructive">●</span>}{x.isFeatured && <span className="ml-2 rounded bg-secondary px-2 py-0.5 text-xs">★</span>}</span>
            <span className="hidden text-xs text-muted-foreground md:inline">{x.clientCompany}</span>
            <StarRating value={x.rating} />
            <span className="text-xs uppercase text-muted-foreground">{x.language}</span>
            <button type="button" onClick={(e) => { e.stopPropagation(); void del(x.id); }} aria-label={t("delete")}><X className="h-4 w-4 text-destructive" /></button>
          </div>))}
        {m.list.length === 0 && <p className="p-4 text-sm text-muted-foreground">{t("noRecords")}</p>}
      </div>
      <Pagination total={m.list.length} page={page} onPageChange={setPage} />
      {(creating || editing) && <TestimonialModal initial={editing ?? undefined} onSave={onSave} onClose={() => { setCreating(false); setEditing(null); }} />}
    </div>
  );
}
