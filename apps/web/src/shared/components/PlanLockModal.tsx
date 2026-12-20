import { Link, useNavigate } from "@tanstack/react-router";
import { Lock, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";

// Modal de bloqueo por plan, estilo A3. La [x] cierra y vuelve al Panel (de nuevo al sidebar);
// la salida real al dato es subir de plan. Informa "se registra todo desde el día uno".
// dismissible=false → bloqueo duro no-cerrable (sin [x]); la única salida es /planes (trial expirado).
export function PlanLockModal({ bodyKey, dismissible = true }: { bodyKey: TranslationKey; dismissible?: boolean }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={t("planLockTitle")}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        {dismissible && (
          <button type="button" onClick={() => void navigate({ to: "/dashboard" })} aria-label={t("cancel")} className="absolute right-3 top-3 text-muted-foreground transition hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-primary">
          <Lock className="h-3.5 w-3.5" /> {t("planLockBadge")}
        </span>
        <h2 className="mt-3 font-display text-xl font-bold text-foreground">{t("planLockTitle")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(bodyKey)}</p>
        <Link to="/planes" className="mt-5 flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90">
          {t("planLockCta")}
        </Link>
      </div>
    </div>
  );
}
