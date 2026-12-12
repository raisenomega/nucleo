import { Link, useLocation } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FOOTER_LINKS } from "@shared/portal/portal.nav";

// Footer fijo móvil/tablet (estilo HUB): 3 accesos directos + botón Menú que abre el modal.
// Targets >=56px de alto (cómodos al dedo); respeta safe-area; activo = color primary del tenant.
export function PortalFooterNav({ onMenu }: { onMenu: () => void }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const base = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold min-h-14";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background pb-[env(safe-area-inset-bottom)]">
      {FOOTER_LINKS.map((n) => n.to ? (
        <Link key={n.key} to={n.to} className={`${base} ${pathname === n.to ? "text-primary" : "text-muted-foreground"}`}>
          <n.icon className="h-6 w-6" />{t(n.key)}
        </Link>
      ) : null)}
      <button type="button" onClick={onMenu} aria-label={t("navMenu")} className={`${base} text-muted-foreground`}>
        <Menu className="h-6 w-6" />{t("navMenu")}
      </button>
    </nav>
  );
}
