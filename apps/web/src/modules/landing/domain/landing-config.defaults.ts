import type { LandingConfig } from "@landing/domain/landing.types";

// Default de LandingConfig (fuente única). Lo usan la ruta /settings/landing/config y los modales de Gestión del
// sitio (SiteConfigSectionModal) como base mientras carga la config real. Puro (sin infra). El hero se conserva en
// el shape como fallback global aunque su editor viva ahora SOLO en el editor por-estilo.
export const EMPTY_LANDING_CONFIG: LandingConfig = {
  heroTitle: "", heroSubtitle: "", heroCtaLabel: "", heroCtaType: "quote", heroCtaHref: "", heroImageUrl: null, heroVideoUrl: null,
  metaTitle: "", metaDescription: "", metaOgImageUrl: null, metaKeywords: [], publicPhone: "", publicWhatsapp: "", publicEmail: "", publicAddress: "",
  businessHours: null, socialFacebook: "", socialInstagram: "", socialYoutube: "", socialTiktok: "",
  socialLinkedin: "", socialX: "", contactConfig: null, blogUrl: "",
  schemaBusinessType: "LocalBusiness", schemaGeoLat: null, schemaGeoLng: null, schemaPriceRange: "$$",
  sectionServicesTitle: "", sectionServicesSubtitle: "", sectionProductsTitle: "", sectionProductsSubtitle: "",
  sectionPackagesTitle: "", sectionPackagesSubtitle: "", catalogPageTitle: "", catalogPageSubtitle: "",
  heroTitleEn: "", heroSubtitleEn: "", heroCtaLabelEn: "",
  sectionServicesTitleEn: "", sectionServicesSubtitleEn: "", sectionProductsTitleEn: "", sectionProductsSubtitleEn: "",
  sectionPackagesTitleEn: "", sectionPackagesSubtitleEn: "", catalogPageTitleEn: "", catalogPageSubtitleEn: "",
};
