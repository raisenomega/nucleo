import { useContext, useEffect, useState } from "react";
import { PublicBrandContext } from "@landing-public/presentation/PublicBrandProvider";
import { imgToDataUri } from "@shared/lib/img-to-data-uri";
import { DEFAULT_PDF_COLORS, type PdfBrand } from "@shared/pdf/pdf-brand";

// Marca white-label para el PDF de la cotización en el landing PÚBLICO (Fase E.2). El widget vive bajo
// PublicBrandProvider (su propio contexto), NO bajo el BrandProvider autenticado que usa usePdfBrand.
// Espejo de usePdfBrand pero leyendo PublicBrandContext: nombre + logo data-URI + colores del tenant.
export function usePublicPdfBrand(): PdfBrand {
  const state = useContext(PublicBrandContext);
  const brand = state.status === "ready" ? state.brand : null;
  const [logo, setLogo] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (brand?.logoUrl) void imgToDataUri(brand.logoUrl, 240).then((d) => { if (alive) setLogo(d); });
    else setLogo(null);
    return () => { alive = false; };
  }, [brand?.logoUrl]);
  return {
    name: brand?.displayName || "",
    logo,
    primaryColor: brand?.primaryColor || DEFAULT_PDF_COLORS.primary,
    accentColor: brand?.accentColor || DEFAULT_PDF_COLORS.accent,
  };
}
