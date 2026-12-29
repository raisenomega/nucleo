import { CenteredModal } from "@shared/components/CenteredModal";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { ProfessionalDetail } from "./ProfessionalDetail";

// DIR-2 · Modal centrado del perfil (lo abre "Ver perfil" en el grid del tenant, sin navegar).
// DIR-R12 · el cuerpo trae sus 4 acciones; la solicitud se envía desde "Contactar" de la card.
export function ProfessionalProfileModal({ lang, p, onClose }: {
  lang: DirLang; p: PublicProfessional; onClose: () => void;
}) {
  const c = DIR_COPY[lang];
  return (
    <CenteredModal title={c.cardViewProfile} onClose={onClose} closeLabel={c.profileBack}>
      <ProfessionalDetail lang={lang} p={p} />
    </CenteredModal>
  );
}
