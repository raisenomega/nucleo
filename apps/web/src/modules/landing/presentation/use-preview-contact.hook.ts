import { useLandingConfig } from "@landing/application/useLandingConfig.hook";
import { supabaseLandingConfigRepository } from "@landing/infrastructure/supabase-landing-config.repository";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const nn = (v: string | null | undefined) => (v && v.trim() !== "" ? v : null);

export type PreviewContact = { contactPhone: string | null; contactEmail: string | null; socialLinks: PublicBrand["socialLinks"] };

// Contacto + redes del tenant por SESION para el preview autenticado. MISMO mapeo que el resolver público por host
// (_public_resolve_tenant_by_host): contact_phone←public_phone, contact_email←public_email, social_links←social_*.
// Así el footer del preview == el del sitio real (antes panelPreviewBrand los vaciaba → no se veían).
export function usePreviewContact(): PreviewContact {
  const { config: c } = useLandingConfig(supabaseLandingConfigRepository);
  return {
    contactPhone: nn(c?.publicPhone), contactEmail: nn(c?.publicEmail),
    socialLinks: {
      facebook: nn(c?.socialFacebook), instagram: nn(c?.socialInstagram), youtube: nn(c?.socialYoutube),
      tiktok: nn(c?.socialTiktok), linkedin: nn(c?.socialLinkedin), x: nn(c?.socialX),
    },
  };
}
