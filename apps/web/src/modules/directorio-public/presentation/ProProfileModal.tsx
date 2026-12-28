import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import type { DirLang } from "@directorio-public/data/copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { ProfessionalDetail } from "@directorio-public/presentation/ProfessionalDetail";

// DIR-R5 · Modal "que sube" del perfil propio del pro (ScreenModal del tenant: full-screen móvil, centrado
// desktop, Portal + scroll-lock + botón-atrás). El resto del portal (tarjeta + solicitudes) ya es inline.
export function ProProfileModal({ lang, c, pro, onClose }: {
  lang: DirLang; c: ProPortalCopy; pro: PublicProfessional; onClose: () => void;
}) {
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-base font-bold text-foreground">{c.navProfile}</h2>
        <button type="button" onClick={onClose} aria-label={c.close}
          className="rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground"><X className="h-4 w-4" /></button>
      </div>
      <div className="p-4"><ProfessionalDetail lang={lang} p={pro} /></div>
    </ScreenModal>
  );
}
