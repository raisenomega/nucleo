import type { Brand } from "@shared/providers/brand-context";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const NO_SOCIAL = { facebook: null, instagram: null, youtube: null, tiktok: null, linkedin: null, x: null };
const NO_LEGAL = { terms: false, privacy: false, data: false, refund: false };

// Marca MINIMA para el preview autenticado: nombre + logo salen de la sesion del panel (useBrand); los colores
// van por CSS vars del contenedor del preview. Los campos que los estilos no consumen van a vacio/default (es un
// preview WYSIWYG del contenido, no el sitio publico real — contacto/legales/redes viven en la marca por host).
export function panelPreviewBrand(b: Brand): PublicBrand {
  return {
    tenantId: b.tenantId ?? "", slug: "", displayName: b.displayName || b.legalName || "",
    landingEnabled: true, stripeEnabled: false, defaultLanguage: "es", themeVariant: "light",
    primaryColor: b.theme.primaryColor ?? "", accentColor: b.theme.accentColor ?? "",
    logoUrl: b.logoUrl, faviconUrl: b.faviconUrl, contactPhone: null, contactEmail: null,
    socialLinks: NO_SOCIAL, legal: NO_LEGAL, legalExtra: [],
  };
}
