import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useToast } from "@shared/providers/toast-context";
import { useLandingStyleOverrides } from "@landing/application/useLandingStyleOverrides.hook";
import { supabaseLandingStyleOverridesRepository } from "@landing/infrastructure/supabase-landing-style-overrides.repository";
import { StyleOverrideEditor } from "@landing/presentation/StyleOverrideEditor";
import type { StyleOverride } from "@landing/domain/landing-style-overrides.types";
import type { LandingStyle } from "@landing/domain/landing-style.types";

const NAMES: Record<string, TranslationKey> = {
  clasico: "lstClasicoName", moderno: "lstModernoName", minimal: "lstMinimalName",
  boutique: "lstBoutiqueName", corporativo: "lstCorporativoName",
};

export const Route = createFileRoute("/_authenticated/settings/landing/style/$style")({ component: Page });

function Page() {
  const { t } = useI18n(); const { can } = useModuleAccess(); const toast = useToast();
  const { style } = Route.useParams();
  const m = useLandingStyleOverrides(supabaseLandingStyleOverridesRepository);
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  if (!NAMES[style]) return <Navigate to="/settings/landing/style" />;
  const over: StyleOverride = m.map[style as LandingStyle] ?? {};
  async function save(o: StyleOverride) {
    const r = await m.saveStyle(style as LandingStyle, o);
    if (r.ok) toast.success(t("saved")); else toast.error(r.error);
  }
  return (
    <div className="space-y-4 p-4 md:p-8">
      <Link to="/settings/landing/style" className="inline-flex items-center gap-1 text-sm font-bold text-muted-foreground transition hover:text-foreground">
        <ChevronLeft className="h-4 w-4" aria-hidden />{t("swBack")}
      </Link>
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("swLayerTitle")} · {t(NAMES[style])}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("swLayerSub")}</p>
      </div>
      <StyleOverrideEditor style={style as LandingStyle} value={over} saving={m.saving} onSave={(o) => void save(o)} />
    </div>
  );
}
