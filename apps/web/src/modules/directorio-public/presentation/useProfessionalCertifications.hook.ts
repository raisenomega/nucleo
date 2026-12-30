// DIR-R22 · Certificaciones públicas de un profesional por slug (null = cargando, [] = sin certificaciones).
import { useEffect, useState } from "react";
import { listPublicCertifications, type ProCertification } from "@shared/directorio/directorio-certifications";

export function useProfessionalCertifications(slug: string) {
  const [rows, setRows] = useState<ProCertification[] | null>(null);
  useEffect(() => {
    let on = true;
    void listPublicCertifications(slug).then((r) => { if (on) setRows(r); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, [slug]);
  return rows;
}
