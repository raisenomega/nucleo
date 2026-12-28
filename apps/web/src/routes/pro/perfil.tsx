import { createFileRoute } from "@tanstack/react-router";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { ProAuthGuard } from "@directorio-public/presentation/ProAuthGuard";
import { ProShell } from "@directorio-public/presentation/ProShell";
import { ProfessionalProfile } from "@directorio-public/presentation/ProfessionalProfile";
import { useMyProfileView } from "@directorio-public/presentation/useMyProfileView.hook";

export const Route = createFileRoute("/pro/perfil")({ component: ProPerfil });

// DIR-R1 · El profesional mira su propio perfil DENTRO del portal (ProShell), sin salir a la landing pública.
function ProPerfil() {
  const lang = currentLang() === "en" ? "en" : "es";
  const cp = PRO_PORTAL_COPY[lang];
  const { pro, loading } = useMyProfileView();
  return (
    <ProAuthGuard require="session">
      <ProShell title={cp.brand}>
        {loading ? <p className="p-8 text-sm text-muted-foreground">{cp.loading}</p> : <ProfessionalProfile lang={lang} p={pro} variant="portal" />}
      </ProShell>
    </ProAuthGuard>
  );
}
