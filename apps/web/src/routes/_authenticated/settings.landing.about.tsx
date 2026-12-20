import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useToast } from "@shared/providers/toast-context";
import { useLandingAbout } from "@landing/application/useLandingAbout.hook";
import { supabaseLandingAboutRepository } from "@landing/infrastructure/supabase-landing-about.repository";
import { LandingAboutEditor } from "@landing/presentation/LandingAboutEditor";
import type { LandingAbout } from "@landing/domain/landing-about.types";

export const Route = createFileRoute("/_authenticated/settings/landing/about")({ component: Page });

function Page() {
  const { t } = useI18n(); const { can } = useModuleAccess(); const toast = useToast();
  const m = useLandingAbout(supabaseLandingAboutRepository);
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  async function save(a: LandingAbout) { const r = await m.save(a); if (r.ok) toast.success(t("saved")); else toast.error(r.error); }
  return (
    <div className="space-y-4 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("landing")} · {t("landingAbout")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("landingAboutSubtitle")}</p>
      </div>
      <LandingAboutEditor value={m.about} saving={m.saving} onSave={(a) => void save(a)} />
    </div>
  );
}
