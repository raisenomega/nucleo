import { type ReactNode, useState } from "react";
import { SessionProvider } from "@shared/providers/SessionProvider";
import { ProSidebar } from "@directorio-public/presentation/ProSidebar";
import { DirectorioTopBar } from "@directorio-public/presentation/DirectorioTopBar";

// DIR-3b/R2 · Shell del portal del profesional. Sidebar (ProSidebar) + header estilo tenant (DirectorioTopBar:
// 9-puntos + Biblia). Monta SessionProvider (solo auth, sin contexto de tenant) que la Biblia reusada necesita;
// I18nProvider ya es global desde __root. El profesional tiene su propia sesión Supabase.
export function ProShell({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <SessionProvider>
      <div className="min-h-screen bg-background text-foreground">
        <ProSidebar title={title} open={open} onClose={() => setOpen(false)} />
        <div className={open ? "md:pl-60" : ""}>
          <DirectorioTopBar open={open} onToggle={() => setOpen((o) => !o)} />
          {children}
        </div>
      </div>
    </SessionProvider>
  );
}
