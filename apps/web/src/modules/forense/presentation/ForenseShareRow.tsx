import { Link2, Ban, Users } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ShareLink } from "@forense/presentation/forense-share";
import { fmtMonth } from "@forense/presentation/ForenseMonthSelect";

// FF-12a.2 · Una fila de enlace de auditor: mes del paquete (o alcance completo), expiración, estado y nº de
// accesos. Botón revocar solo si canAct y el enlace sigue vivo. NUNCA muestra el token (solo existe su hash).
export function ForenseShareRow({ link, canAct, busy, onRevoke }: { link: ShareLink; canAct: boolean; busy: boolean; onRevoke: () => void }) {
  const { t, locale } = useI18n();
  const expired = new Date(link.expiresAt) < new Date();
  const dead = !!link.revokedAt || expired;
  const status = link.revokedAt ? t("forenseShareRevoked") : expired ? t("forenseShareExpired") : t("forenseShareActive");
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-sm">
      <div className="flex flex-col gap-0.5">
        <span className="flex items-center gap-2 font-bold text-foreground">
          <Link2 className="h-4 w-4" /> {link.periodMonth ? fmtMonth(link.periodMonth, locale) : t("forenseShareScopeFull")}
        </span>
        <span className="text-xs text-muted-foreground">
          {t("forenseShareExpires")}: {new Date(link.expiresAt).toLocaleDateString(locale)} ·{" "}
          <span className={dead ? "text-muted-foreground" : "font-bold text-foreground"}>{status}</span>
          {link.accessCount > 0 && <> · <Users className="inline h-3 w-3" /> {link.accessCount}</>}
        </span>
      </div>
      {canAct && !dead && (
        <button type="button" onClick={onRevoke} disabled={busy} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50">
          <Ban className="h-3.5 w-3.5" /> {t("forenseShareRevoke")}
        </button>
      )}
    </div>
  );
}
