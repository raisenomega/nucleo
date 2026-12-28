import { useEffect, useState } from "react";
import { listActiveProfessionals } from "@shared/directorio/directorio.repository";
import type { PublicProfessional } from "@shared/directorio/professional.types";

// DIR-2 · Carga el perfil público por slug (reusa la lista activa; no hay RPC get-by-slug en v1). null = no encontrado.
export function useProfessionalProfile(slug: string) {
  const [pro, setPro] = useState<PublicProfessional | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void listActiveProfessionals().then((list) => {
      setPro(list.find((p) => p.slug === slug) ?? null);
      setLoading(false);
    });
  }, [slug]);
  return { pro, loading };
}
