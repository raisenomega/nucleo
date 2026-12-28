import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import type { DirLang } from "@directorio-public/data/copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import { ProInbox } from "@directorio-public/presentation/ProInbox";
import { ProfessionalCard } from "@directorio-public/presentation/ProfessionalCard";
import { ProfessionalDetail } from "@directorio-public/presentation/ProfessionalDetail";
import { useMyProfileView } from "@directorio-public/presentation/useMyProfileView.hook";

export type ProModal = "requests" | "card" | "profile";

// DIR-R4 · Detalle del portal del pro en modal "que sube" (ScreenModal del tenant: full-screen móvil, centrado
// desktop, Portal + scroll-lock + botón-atrás). card → ProfessionalCard; "Ver perfil" cambia a profile.
export function ProDashboardModals({ which, lang, c, onClose, onOpen }: {
  which: ProModal; lang: DirLang; c: ProPortalCopy; onClose: () => void; onOpen: (m: ProModal) => void;
}) {
  const { pro, loading } = useMyProfileView();
  const title = which === "requests" ? c.navRequests : which === "card" ? c.navCard : c.navProfile;
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-base font-bold text-foreground">{title}</h2>
        <button type="button" onClick={onClose} aria-label={c.close}
          className="rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground"><X className="h-4 w-4" /></button>
      </div>
      <div className="p-4">
        {which === "requests" ? <ProInbox c={c} />
          : loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
          : !pro ? <p className="text-sm text-muted-foreground">{c.noProfile}</p>
          : which === "card" ? <div className="mx-auto max-w-sm"><ProfessionalCard lang={lang} p={pro} onView={() => onOpen("profile")} /></div>
          : <ProfessionalDetail lang={lang} p={pro} />}
      </div>
    </ScreenModal>
  );
}
