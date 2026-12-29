// DIR-R12 · Reseñas públicas de un profesional por slug (null = cargando, [] = sin reseñas).
import { useEffect, useState } from "react";
import { listProfessionalReviews } from "@shared/directorio/directorio.repository";
import type { DealReview } from "@shared/directorio/deal.types";

export function useProfessionalReviews(slug: string) {
  const [rows, setRows] = useState<DealReview[] | null>(null);
  useEffect(() => {
    let on = true;
    void listProfessionalReviews(slug).then((r) => { if (on) setRows(r); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, [slug]);
  return rows;
}
