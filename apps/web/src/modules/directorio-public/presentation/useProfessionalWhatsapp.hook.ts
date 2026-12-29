// DIR-R13 · WhatsApp público de un profesional por slug (null = privado/sin número). Para el botón del perfil.
import { useEffect, useState } from "react";
import { getPublicWhatsapp } from "@shared/directorio/directorio-whatsapp.repository";

export function useProfessionalWhatsapp(slug: string) {
  const [wa, setWa] = useState<string | null>(null);
  useEffect(() => {
    let on = true;
    void getPublicWhatsapp(slug).then((v) => { if (on) setWa(v); });
    return () => { on = false; };
  }, [slug]);
  return wa;
}
