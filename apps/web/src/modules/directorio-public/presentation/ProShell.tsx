import { type ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Menu, LogOut, User, Inbox } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { signOutProfessional } from "@shared/directorio/directorio-auth";

// Shell del área autenticada del profesional del Directorio. Imita el sidebar del tenant (aside fija w-60, borde,
// bg-sidebar-background, header con inicial + nombre) SIN su contexto (BrandProvider/plan/i18n). La navegación
// vive aquí (único origen); "Cerrar sesión" abajo cablea signOutProfessional → /pro/login (replace, PR #1111).
const LINK = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-body";
export function ProShell({ title, children }: { title: string; children: ReactNode }) {
  const c = PRO_PORTAL_COPY[currentLang() === "en" ? "en" : "es"];
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const onSignOut = async () => { await signOutProfessional(); void nav({ to: "/pro/login", replace: true }); };
  const cls = (active: boolean) => `${LINK} ${active ? "font-bold" : "hover:bg-secondary"}`;
  return (
    <div className="min-h-screen bg-background text-foreground">
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed z-40 flex h-full w-60 flex-col border-r border-border bg-sidebar-background transition-transform duration-300 md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-2 border-b border-border px-4 py-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground">{(title.trim()[0] || "D").toUpperCase()}</span>
          <span className="truncate font-display text-lg font-bold">{title}</span>
        </div>
        <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-2" onClick={() => setOpen(false)}>
          <Link to="/pro/unirse" className={cls(pathname.startsWith("/pro/unirse"))}><User className="h-5 w-5 shrink-0" /><span>{c.navCard}</span></Link>
          <Link to="/pro/solicitudes" className={cls(pathname.startsWith("/pro/solicitudes"))}><Inbox className="h-5 w-5 shrink-0" /><span>{c.navRequests}</span></Link>
        </nav>
        <button type="button" onClick={onSignOut} className="flex items-center gap-3 border-t border-border px-4 py-4 text-left text-sm font-body hover:bg-secondary">
          <LogOut className="h-5 w-5 shrink-0" /><span>{c.signOut}</span>
        </button>
      </aside>
      <button type="button" onClick={() => setOpen(true)} aria-label={c.menu} className="fixed left-4 top-4 z-20 rounded-lg bg-secondary p-2 md:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <div className="md:pl-60">{children}</div>
    </div>
  );
}
