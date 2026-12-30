import { useCallback, useEffect, useState } from "react";
import { getMyProfessional } from "@shared/directorio/directorio-onboarding";
import { listActiveProfessionals } from "@shared/directorio/directorio.repository";
import type { PublicProfessional } from "@shared/directorio/professional.types";

// DIR-R1/R17 · Vista del perfil propio del profesional dentro del portal: resuelve su slug (get_my_professional)
// y trae su ficha pública de la lista activa (solo aparece si está 'active'). reload() refresca tras editar.
export function useMyProfileView() {
  const [pro, setPro] = useState<PublicProfessional | null>(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    const me = await getMyProfessional();
    if (me?.slug) {
      const list = await listActiveProfessionals();
      setPro(list.find((p) => p.slug === me.slug) ?? null);
    }
    setLoading(false);
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { pro, loading, reload };
}
