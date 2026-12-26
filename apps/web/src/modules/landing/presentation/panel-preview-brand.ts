import type { Brand } from "@shared/providers/brand-context";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";
import type { PreviewContact } from "@landing/presentation/use-preview-contact.hook";

const NO_SOCIAL = { facebook: null, instagram: null, youtube: null, tiktok: null, linkedin: null, x: null };
const NO_LEGAL = { terms: false, privacy: false, data: false, refund: false };
const NO_CONTACT: PreviewContact = { contactPhone: null, contactEmail: null, socialLinks: NO_SOCIAL };

// Marca MINIMA para el preview autenticado: nombre + logo salen de la sesion del panel (useBrand); los colores
// van por CSS vars del contenedor del preview. legal/legalExtra (usePreviewLegal) y contacto/redes (usePreviewContact)
// vienen por sesion para que el footer muestre los datos reales del tenant; el resto que los estilos no consumen va
// a vacio/default.
export function panelPreviewBrand(b: Brand, legal: PublicBrand["legal"] = NO_LEGAL, legalExtra: PublicBrand["legalExtra"] = [], contact: PreviewContact = NO_CONTACT): PublicBrand {
  return {
    tenantId: b.tenantId ?? "", slug: "", displayName: b.displayName || b.legalName || "",
    landingEnabled: true, stripeEnabled: false, defaultLanguage: "es", themeVariant: "light",
    primaryColor: b.theme.primaryColor ?? "", accentColor: b.theme.accentColor ?? "",
    logoUrl: b.logoUrl, faviconUrl: b.faviconUrl, contactPhone: contact.contactPhone, contactEmail: contact.contactEmail,
    socialLinks: contact.socialLinks, legal, legalExtra,
  };
}
