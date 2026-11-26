import { useState } from "react";
import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { useLegalPages } from "@landing/application/useLegalPages.hook";
import { supabaseLegalPagesRepository as repo } from "@landing/infrastructure/supabase-legal-pages.repository";
import { CustomLegalTermEditor } from "@landing/presentation/legal/CustomLegalTermEditor";
import type { LegalPageInput } from "@landing/domain/legal-page.types";

// Lista de términos adicionales + botón "Añadir término". Cada uno se guarda/borra solo (se ve en el footer).
export function CustomLegalTermsSection() {
  const { t } = useI18n(); const toast = useToast();
  const m = useLegalPages(repo);
  const [adding, setAdding] = useState(false);
  async function save(id: string | null, p: LegalPageInput) {
    const r = id ? await m.update(id, p) : await m.create(p);
    if (r.ok) { toast.success(t("saved")); setAdding(false); } else toast.error(r.error);
  }
  async function del(id: string) {
    if (!window.confirm(t("confirmDelete"))) return;
    const r = await m.remove(id); if (r.ok) toast.success(t("saved")); else toast.error(r.error);
  }
  return (
    <div className="space-y-3 rounded-lg border border-border p-4">
      <div>
        <h2 className="font-bold text-foreground">{t("legalCustomTitle")}</h2>
        <p className="text-xs text-muted-foreground">{t("legalCustomHint")}</p>
      </div>
      {(m.pages ?? []).map((pg) => (
        <CustomLegalTermEditor key={pg.id} busy={m.busy}
          initial={{ titleEs: pg.titleEs, titleEn: pg.titleEn, contentEs: pg.contentEs, contentEn: pg.contentEn, active: pg.active }}
          onSave={(p) => void save(pg.id, p)} onDelete={() => void del(pg.id)} />
      ))}
      {adding
        ? <CustomLegalTermEditor busy={m.busy} onSave={(p) => void save(null, p)} onCancel={() => setAdding(false)} />
        : <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2 text-sm font-bold text-foreground"><Plus className="h-4 w-4" />{t("legalAdd")}</button>}
    </div>
  );
}
