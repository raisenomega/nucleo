import { Link } from "@tanstack/react-router";
import { X, LogOut } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { MENU_TILES } from "@shared/portal/portal.nav";

// Modal Menú (patrón "Más" de HUB, no drawer): grilla de tiles lucide + nombre de cada sección.
// Full-screen en móvil, tarjeta centrada en tablet. Cierra al navegar o tocar overlay.
export function PortalMenuModal({ open, onClose, onLogout }: { open: boolean; onClose: () => void; onLogout: () => void }) {
  const { t } = useI18n();
  if (!open) return null;
  const tile = "flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-4 text-center min-h-20";
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/50 sm:items-center sm:justify-center" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}
        className="mt-auto flex max-h-[85vh] flex-col overflow-y-auto rounded-t-2xl bg-background p-4 sm:mt-0 sm:w-full sm:max-w-md sm:rounded-2xl">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-foreground">{t("navMenu")}</span>
          <button type="button" onClick={onClose} aria-label={t("cancel")} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-secondary"><X className="h-6 w-6" /></button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {MENU_TILES.map((n) => n.to ? (
            <Link key={n.key} to={n.to} onClick={onClose} className={`${tile} text-foreground`}>
              <n.icon className="h-7 w-7 text-primary" /><span className="text-xs font-semibold">{t(n.key)}</span>
            </Link>
          ) : (
            <a key={n.key} href={n.href} onClick={onClose} className={`${tile} text-foreground`}>
              <n.icon className="h-7 w-7 text-primary" /><span className="text-xs font-semibold">{t(n.key)}</span>
            </a>
          ))}
        </div>
        <button type="button" onClick={() => { onClose(); onLogout(); }}
          className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-semibold text-foreground">
          <LogOut className="h-5 w-5" />{t("signOut")}
        </button>
      </div>
    </div>
  );
}
