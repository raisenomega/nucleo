import { useNavigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useTrialInfo } from "@shared/hooks/useTrialInfo.hook";

// Aviso de trial (R2): cuenta regresiva + CTA "Activar plan" → /planes. El BLOQUEO al expirar lo dueña
// BillingGate (overlay app-wide no-cerrable → /planes), por eso aquí solo mostramos mientras queden días.
export function TrialBanner() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { trial, expired, daysLeft } = useTrialInfo();

  if (!trial || expired) return null;

  return (
    <div className="m-3 flex flex-wrap items-center justify-center gap-3 rounded-lg bg-secondary text-foreground px-4 py-2 font-body text-sm">
      <span>{t("trialBanner", { days: daysLeft })}</span>
      <button type="button" onClick={() => void navigate({ to: "/planes" })}
        className="rounded-md bg-primary text-primary-foreground px-3 py-1 font-semibold">
        {t("trialActivateCta")}
      </button>
    </div>
  );
}
