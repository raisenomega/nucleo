// DIR-R36 · Portafolio público de un profesional por slug (null = cargando, [] = sin trabajos).
import { useEffect, useState } from "react";
import { listPublicPortfolio, type PortfolioItem } from "@shared/directorio/directorio-portfolio";

export function usePortfolio(slug: string) {
  const [rows, setRows] = useState<PortfolioItem[] | null>(null);
  useEffect(() => {
    let on = true;
    void listPublicPortfolio(slug).then((r) => { if (on) setRows(r); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, [slug]);
  return rows;
}
