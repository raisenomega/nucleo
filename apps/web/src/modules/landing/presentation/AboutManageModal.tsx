import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { ScreenModal } from "@shared/components/ScreenModal";
import { LandingAboutEditor } from "@landing/presentation/LandingAboutEditor";
import { useLandingAbout } from "@landing/application/useLandingAbout.hook";
import { supabaseLandingAboutRepository } from "@landing/infrastructure/supabase-landing-about.repository";
import type { LandingAbout } from "@landing/domain/landing-about.types";

// "Quiénes somos" (about) desde el composer por-estilo (R-A1): editor de contenido en modal, sin salir del estilo.
export function AboutManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const m = useLandingAbout(supabaseLandingAboutRepository);
  async function save(a: LandingAbout) {
    const r = await m.save(a);
    if (r.ok) { toast.success(t("saved")); onClose(); } else toast.error(r.error);
  }
  return (
    <ScreenModal onClose={onClose}>
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("swSecAbout")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4">
        <LandingAboutEditor value={m.about} saving={m.saving} onSave={(a) => void save(a)} />
      </div>
    </ScreenModal>
  );
}
