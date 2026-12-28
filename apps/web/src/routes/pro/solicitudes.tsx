import { createFileRoute } from "@tanstack/react-router";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { ProAuthGuard } from "@directorio-public/presentation/ProAuthGuard";
import { ProShell } from "@directorio-public/presentation/ProShell";
import { ProInbox } from "@directorio-public/presentation/ProInbox";

export const Route = createFileRoute("/pro/solicitudes")({ component: ProSolicitudes });

// DIR-3b · Inbox del profesional dentro del portal (ProShell). Guard de sesión (ProAuthGuard, bfcache-safe).
function ProSolicitudes() {
  const c = PRO_PORTAL_COPY[currentLang() === "en" ? "en" : "es"];
  return (
    <ProAuthGuard require="session">
      <ProShell title={c.brand}>
        <ProInbox c={c} />
      </ProShell>
    </ProAuthGuard>
  );
}
