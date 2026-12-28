import { useState, type ReactNode } from "react";
import { Menu, LogOut } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { signOutProfessional } from "@shared/directorio/directorio-auth";

// Shell del área autenticada del profesional del Directorio. Imita el sidebar del tenant (aside fija w-60,
// borde, bg-sidebar-background, header con inicial + nombre) pero SIN su contexto (BrandProvider/plan/i18n),
// que el área profesional no tiene. La zona <nav> queda vacía a propósito, lista para ir llenando
// funcionalidades. Por ahora solo "Cerrar sesión" abajo: cablea signOutProfessional → /pro/login (replace).
export function ProShell({ title, signOutLabel, children }: { title: string; signOutLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const onSignOut = async () => { await signOutProfessional(); void nav({ to: "/pro/login", replace: true }); };
  return (
    <div className="min-h-screen bg-background text-foreground">
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed z-40 flex h-full w-60 flex-col border-r border-border bg-sidebar-background transition-transform duration-300 md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-2 border-b border-border px-4 py-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground">{(title.trim()[0] || "D").toUpperCase()}</span>
          <span className="truncate font-display text-lg font-bold">{title}</span>
        </div>
        <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-2" />
        <button type="button" onClick={onSignOut} className="flex items-center gap-3 border-t border-border px-4 py-4 text-left text-sm font-body hover:bg-secondary">
          <LogOut className="h-5 w-5 shrink-0" /><span>{signOutLabel}</span>
        </button>
      </aside>
      <button type="button" onClick={() => setOpen(true)} aria-label={signOutLabel} className="fixed left-4 top-4 z-20 rounded-lg bg-secondary p-2 md:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <div className="md:pl-60">{children}</div>
    </div>
  );
}
