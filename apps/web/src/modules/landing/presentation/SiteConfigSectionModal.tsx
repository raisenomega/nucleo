import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useLandingConfig } from "@landing/application/useLandingConfig.hook";
import { supabaseLandingConfigRepository } from "@landing/infrastructure/supabase-landing-config.repository";
import { EMPTY_LANDING_CONFIG } from "@landing/domain/landing-config.defaults";
import { LandingConfigMetaSection } from "@landing/presentation/LandingConfigMetaSection";
import { LandingConfigContactSection } from "@landing/presentation/LandingConfigContactSection";
import { LandingConfigSocialSchemaSection } from "@landing/presentation/LandingConfigSocialSchemaSection";
import { LandingConfigSectionsSection, CATALOG_ROWS } from "@landing/presentation/LandingConfigSectionsSection";
import type { LandingConfig } from "@landing/domain/landing.types";

// Cada pieza de "Gestión del sitio" como modal enfocado e INDEPENDIENTE (decisión del dueño: una fila por sección,
// no un "Ajustes del sitio" bundle). Carga la config completa, edita SOLO su sección y guarda UPSERT completo → las
// demás (incl. hero global, que ya no se edita aquí) se preservan. Reusa los LandingConfig*Section de la ruta (DRY).
export type SiteCfgKey = "meta" | "contact" | "social" | "sectionTitles" | "catalog";
const TITLES: Record<SiteCfgKey, TranslationKey> = {
  meta: "metaSeo", contact: "contactSection", social: "socialSection", sectionTitles: "sectionTitlesSection", catalog: "catalogPageSection",
};

export function SiteConfigSectionModal({ section, onClose }: { section: SiteCfgKey; onClose: () => void }) {
  const { t } = useI18n(); const toast = useToast();
  const m = useLandingConfig(supabaseLandingConfigRepository);
  const [draft, setDraft] = useState<LandingConfig>(EMPTY_LANDING_CONFIG);
  const [ready, setReady] = useState(false);
  // Listo cuando la carga terminó, haya fila o no: sin fila, se edita EMPTY_LANDING_CONFIG y el save la crea (upsert).
  useEffect(() => { if (m.loaded) { if (m.config) setDraft(m.config); setReady(true); } }, [m.loaded, m.config]);
  const set = (p: Partial<LandingConfig>) => setDraft((d) => ({ ...d, ...p }));
  async function save() { const r = await m.save(draft); if (r.ok) { toast.success(t("saved")); onClose(); } else toast.error(r.error); }
  const body = (c: LandingConfig) => {
    switch (section) {
      case "meta": return <LandingConfigMetaSection c={c} set={set} />;
      case "contact": return <LandingConfigContactSection c={c} set={set} />;
      case "social": return <LandingConfigSocialSchemaSection c={c} set={set} />;
      case "sectionTitles": return <LandingConfigSectionsSection c={c} set={set} />;
      case "catalog": return <LandingConfigSectionsSection c={c} set={set} rows={CATALOG_ROWS} />;
    }
  };
  return (
    <ScreenModal onClose={onClose}>
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t(TITLES[section])}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="space-y-4 p-4">
        {ready ? body(draft) : <p className="py-8 text-center text-sm text-muted-foreground">…</p>}
        <button type="button" disabled={m.saving || !ready} onClick={() => void save()}
          className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{m.saving ? t("sending") : t("save")}</button>
      </div>
    </ScreenModal>
  );
}
