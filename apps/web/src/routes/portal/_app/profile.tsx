import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Settings, User } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { PortalProfileForm } from "@shared/portal/PortalProfileForm";
import { PortalPaymentMethods } from "@shared/portal/PortalPaymentMethods";
import { PortalSettingsPanel } from "@shared/portal/PortalSettingsPanel";

export const Route = createFileRoute("/portal/_app/profile")({ component: PortalProfilePage });

// Mi perfil con chip a la derecha: Perfil (datos + métodos de pago) ↔ Configuración (todo lo del engranaje).
function PortalProfilePage() {
  const { t } = useI18n();
  const { customer, refresh } = usePortal();
  const [settings, setSettings] = useState(false);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-foreground">{t(settings ? "navSettings" : "pMyProfile")}</h1>
        <button type="button" onClick={() => setSettings((s) => !s)}
          className="flex items-center gap-1.5 rounded-full border border-primary bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">
          {settings ? <User className="h-4 w-4" /> : <Settings className="h-4 w-4" />}
          {t(settings ? "pMyProfile" : "navSettings")}
        </button>
      </div>
      {settings ? <PortalSettingsPanel /> : (
        <>
          <PortalProfileForm profile={customer} onSaved={refresh} />
          <PortalPaymentMethods />
        </>
      )}
    </div>
  );
}
