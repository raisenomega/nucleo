import { CenteredModal } from "@shared/components/CenteredModal";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { ProfessionalDetail } from "./ProfessionalDetail";

// DIR-2 · Modal centrado del perfil (lo abre "Ver perfil" en el grid del tenant, sin navegar).
// onContact (DIR-3a): lo pasa al cuerpo para habilitar "Contactar" → abre la solicitud.
export function ProfessionalProfileModal({ lang, p, onClose, onContact }: {
  lang: DirLang; p: PublicProfessional; onClose: () => void; onContact: () => void;
}) {
  const c = DIR_COPY[lang];
  return (
    <CenteredModal title={c.cardViewProfile} onClose={onClose} closeLabel={c.profileBack}>
      <ProfessionalDetail lang={lang} p={p} onContact={onContact} />
    </CenteredModal>
  );
}
