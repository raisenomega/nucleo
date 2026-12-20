import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useTenantPublicHost } from "@shared/hooks/useTenantPublicHost";
import { useToast } from "@shared/providers/toast-context";
import { useLandingStyle } from "@landing/application/useLandingStyle.hook";
import { supabaseLandingStyleRepository } from "@landing/infrastructure/supabase-landing-style.repository";
import { LandingStylePicker } from "@landing/presentation/LandingStylePicker";
import type { LandingStyle } from "@landing/domain/landing-style.types";

export const Route = createFileRoute("/_authenticated/settings/landing/style")({ component: Page });

function Page() {
  const { t } = useI18n(); const { can } = useModuleAccess(); const toast = useToast();
  const m = useLandingStyle(supabaseLandingStyleRepository);
  const publicHost = useTenantPublicHost();
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  async function choose(s: LandingStyle) { const r = await m.save(s); if (r.ok) toast.success(t("saved")); else toast.error(r.error); }
  return (
    <div className="space-y-4 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("landing")} · {t("landingStyle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("landingStyleSubtitle")}</p>
      </div>
      <LandingStylePicker value={m.style} onSelect={(s) => void choose(s)} saving={m.saving} publicHost={publicHost} />
    </div>
  );
}
