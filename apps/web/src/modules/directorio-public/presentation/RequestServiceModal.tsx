import { CenteredModal } from "@shared/components/CenteredModal";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";
import { RequestServiceForm } from "./RequestServiceForm";

// DIR-3a · Modal centrado de la solicitud, abierto desde "Contactar" en el perfil del profesional.
export function RequestServiceModal({ lang, slug, proName, onClose }: {
  lang: DirLang; slug: string; proName: string; onClose: () => void;
}) {
  const c = DIR_COPY[lang];
  return (
    <CenteredModal title={`${c.reqTitle} · ${proName}`} onClose={onClose} closeLabel={c.profileBack}>
      <RequestServiceForm lang={lang} slug={slug} />
    </CenteredModal>
  );
}
