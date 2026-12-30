// DIR-R21 · Proyectos destacados públicos de un profesional por slug (null = cargando, [] = sin proyectos).
import { useEffect, useState } from "react";
import { listPublicProjects, type ProProject } from "@shared/directorio/directorio-projects";

export function useProfessionalProjects(slug: string) {
  const [rows, setRows] = useState<ProProject[] | null>(null);
  useEffect(() => {
    let on = true;
    void listPublicProjects(slug).then((r) => { if (on) setRows(r); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, [slug]);
  return rows;
}
