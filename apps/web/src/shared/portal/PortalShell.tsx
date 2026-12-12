import { useEffect, useState } from "react";
import { Outlet, Link, useNavigate } from "@tanstack/react-router";
import { Sun, Moon } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PortalFooterNav } from "@shared/portal/PortalFooterNav";
import { PortalMenuModal } from "@shared/portal/PortalMenuModal";
import { PortalNotifBell } from "@shared/portal/PortalNotifBell";
import { signOutCustomer } from "@shared/portal/portal-auth";
import { applySavedTheme, toggleTheme, isDark } from "@shared/portal/portal-theme";
import type { CustomerProfile } from "@shared/portal/customer.types";

// Shell del portal (estilo HUB): header con identidad del tenant + campana + tema; contenido en columna
// centrada responsive (móvil full · tablet max-w-2xl); footer de 4 (3 links + Menú modal). Sin sidebar.
export function PortalShell({ customer, logoUrl, displayName }: { customer: CustomerProfile; logoUrl: string | null; displayName: string }) {
  const { t, setLocale } = useI18n();
  const nav = useNavigate();
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { applySavedTheme(); setDark(isDark()); }, []);
  useEffect(() => { if (customer.language === "es" || customer.language === "en") setLocale(customer.language); }, [customer.language, setLocale]);
  const out = async () => { await signOutCustomer(); void nav({ to: "/portal/login" }); };
  const flip = () => { toggleTheme(); setDark(isDark()); };
  const ico = "grid h-11 w-11 shrink-0 place-items-center rounded-xl hover:bg-secondary";
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-secondary text-foreground">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background p-3">
        <Link to="/portal" className="flex min-w-0 items-center gap-2">
          {logoUrl ? <img src={logoUrl} alt="" className="h-9 w-9 shrink-0 rounded-xl object-cover" /> : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary font-display font-bold text-primary-foreground">{(displayName.trim()[0] ?? "N").toUpperCase()}</span>}
          <span className="truncate font-display font-bold">{displayName}</span>
        </Link>
        <div className="flex-1" />
        <button type="button" onClick={flip} aria-label={t("pTheme")} className={ico}>{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
        <PortalNotifBell />
      </header>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl p-4 pb-24"><Outlet /></div>
      </main>
      <PortalFooterNav onMenu={() => setMenuOpen(true)} />
      <PortalMenuModal open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={() => void out()} />
    </div>
  );
}
