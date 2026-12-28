import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { LogOut, User, Inbox, Eye } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { PRO_PORTAL_COPY } from "@directorio-public/data/pro-portal.copy";
import { signOutProfessional } from "@shared/directorio/directorio-auth";

// DIR-R2 · Sidebar del portal del profesional (extraído de ProShell). Nav (Mi tarjeta + Solicitudes) +
// "Cerrar sesión" abajo (signOutProfessional → /pro/login replace). Responsive: overlay con toggle en móvil.
const LINK = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-body";
export function ProSidebar({ title, open, onClose }: { title: string; open: boolean; onClose: () => void }) {
  const c = PRO_PORTAL_COPY[currentLang() === "en" ? "en" : "es"];
  const nav = useNavigate();
  const { pathname } = useLocation();
  const onSignOut = async () => { await signOutProfessional(); void nav({ to: "/pro/login", replace: true }); };
  const cls = (active: boolean) => `${LINK} ${active ? "font-bold" : "hover:bg-secondary"}`;
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onClose} />}
      <aside className={`fixed z-40 flex h-full w-60 flex-col border-r border-border bg-sidebar-background transition-transform duration-300 md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-2 border-b border-border px-4 py-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground">{(title.trim()[0] || "D").toUpperCase()}</span>
          <span className="truncate font-display text-lg font-bold">{title}</span>
        </div>
        <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-2" onClick={onClose}>
          <Link to="/pro/unirse" className={cls(pathname.startsWith("/pro/unirse"))}><User className="h-5 w-5 shrink-0" /><span>{c.navCard}</span></Link>
          <Link to="/pro/solicitudes" className={cls(pathname.startsWith("/pro/solicitudes"))}><Inbox className="h-5 w-5 shrink-0" /><span>{c.navRequests}</span></Link>
          <Link to="/pro/perfil" className={cls(pathname.startsWith("/pro/perfil"))}><Eye className="h-5 w-5 shrink-0" /><span>{c.navProfile}</span></Link>
        </nav>
        <button type="button" onClick={onSignOut} className="flex items-center gap-3 border-t border-border px-4 py-4 text-left text-sm font-body hover:bg-secondary">
          <LogOut className="h-5 w-5 shrink-0" /><span>{c.signOut}</span>
        </button>
      </aside>
    </>
  );
}
