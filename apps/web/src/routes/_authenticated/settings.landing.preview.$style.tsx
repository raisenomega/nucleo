import type { CSSProperties } from "react";
import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useBrand } from "@shared/providers/brand-context";
import { hexToHsl } from "@shared/lib/color";
import { isReady, isLoading } from "@shared/types/fetch-state.types";
import { MotionProvider } from "@landing-public/motion/motion-loader";
import { usePanelLandingHome } from "@landing-public/presentation/usePanelLandingHome.hook";
import { StyledLanding } from "@landing-public/presentation/StyledLanding";
import { panelPreviewBrand } from "@landing/presentation/panel-preview-brand";
import { usePreviewLegal } from "@landing/presentation/use-preview-legal.hook";
import { usePreviewContact } from "@landing/presentation/use-preview-contact.hook";
import "@landing-public/styles/landing.css";

// Preview REAL (autenticado): renderiza el CONTENIDO del tenant logueado en el estilo elegido, con sus overrides
// resueltos (medios del hero + fondo incluidos). Resuelve el tenant por SESION (usePanelLandingHome), no por host,
// asi todo tenant lo ve con o sin dominio. Reusa StyledLanding (mismo arbol que el sitio publico).
export const Route = createFileRoute("/_authenticated/settings/landing/preview/$style")({ component: Page });

function Page() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const { style } = Route.useParams();
  const brand = useBrand();
  const { legal, legalExtra } = usePreviewLegal();
  const contact = usePreviewContact();
  const homeState = usePanelLandingHome();
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  const vars: CSSProperties = {
    "--tenant-primary-hsl": hexToHsl(brand.theme.primaryColor ?? "") || "243 75% 59%",
    "--tenant-accent-hsl": hexToHsl(brand.theme.accentColor ?? "") || "188 94% 43%",
  } as CSSProperties;
  const back = (
    <Link to="/settings/landing/style" aria-label={t("swBack")}
      className="fixed left-3 top-3 z-50 inline-flex items-center gap-1 rounded-full bg-background/90 px-3 py-1.5 text-xs font-bold text-foreground shadow-md ring-1 ring-border backdrop-blur">
      <ChevronLeft className="h-4 w-4" aria-hidden />{t("swBack")}
    </Link>
  );
  if (isLoading(homeState)) return <div className="min-h-screen bg-background">{back}</div>;
  if (!isReady(homeState)) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6 text-center text-foreground">
      {back}<p className="max-w-md text-sm text-muted-foreground">{t("swPreviewUnavailable")}</p>
    </div>
  );
  return (
    <MotionProvider>
      {back}
      <div style={vars}><StyledLanding home={homeState.data} brand={panelPreviewBrand(brand, legal, legalExtra, contact)} style={style} /></div>
    </MotionProvider>
  );
}
