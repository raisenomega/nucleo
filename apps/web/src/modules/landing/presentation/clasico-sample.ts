// Datos de MUESTRA para el preview del estilo "Clásico". Negocio ficticio, sin tenant real ni demo de
// plataforma. Alimenta los componentes públicos reales del estilo (HeroFlat/HomeSections/…) en una ruta libre.
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

export const SAMPLE_NAME = "Aurora Studio";

export const SAMPLE_BRAND: PublicBrand = {
  tenantId: "sample", slug: "aurora-studio", displayName: SAMPLE_NAME,
  landingEnabled: true, stripeEnabled: false, defaultLanguage: "es", themeVariant: "auto",
  primaryColor: "", accentColor: "", logoUrl: null, faviconUrl: null, // color real = CSS vars HSL del contenedor del preview (no hex en src)
  contactPhone: "+1 555 0100", contactEmail: "hola@aurorastudio.example",
  socialLinks: { facebook: null, instagram: "#", youtube: null, tiktok: null, linkedin: "#", x: null },
  legal: { terms: false, privacy: false, data: false, refund: false }, legalExtra: [],
};

export const CLASICO_SAMPLE: LandingHome = {
  hero: {
    hero_title: "Aurora Studio", hero_subtitle: "Diseño y bienestar para tu día a día.",
    hero_cta_label: "Reservar ahora", hero_cta_type: "contact",
    section_products_title: "Productos destacados", section_services_title: "Servicios", meta_description: "Aurora Studio — muestra de estilo.",
    // Enciende la sección "Páginas de servicios" SOLO en la muestra del preview (para demostrarla); el tenant real nace OFF.
    style_overrides: { clasico: { sections: [{ key: "about", enabled: false }, { key: "service_pages", enabled: true }, { key: "categories", enabled: true }, { key: "products", enabled: true }, { key: "services", enabled: true }, { key: "packages", enabled: true }, { key: "testimonials", enabled: true }, { key: "faqs", enabled: true }] } },
  },
  service_pages: [
    { slug: "jardin-vertical", title: "Jardín Vertical", subtitle: "Diseño e instalación de muros verdes a medida.", badge: "Destacado", image_url: null },
    { slug: "spa-en-casa", title: "Spa en Casa", subtitle: "Rituales de bienestar con productos Aurora.", badge: null, image_url: null },
    { slug: "regalos-corporativos", title: "Regalos Corporativos", subtitle: "Sets personalizados para tu equipo o clientes.", badge: "Nuevo", image_url: null },
  ],
  categories: [
    { id: "c1", slug: "cuidado", name: "Cuidado", icon_name: null, image_url: null },
    { id: "c2", slug: "estudio", name: "Estudio", icon_name: null, image_url: null },
    { id: "c3", slug: "regalos", name: "Regalos", icon_name: null, image_url: null },
  ],
  featured_products: [
    { id: "p1", slug: "kit-aurora", name: "Kit Aurora", short_description: "Set esencial de cuidado.", price: 49, compare_at_price: 69, currency: "USD", primary_image_url: null, badge_label: "Nuevo" },
    { id: "p2", slug: "vela-brisa", name: "Vela Brisa", short_description: "Aroma cítrico suave.", price: 18, compare_at_price: null, currency: "USD", primary_image_url: null },
    { id: "p3", slug: "cuaderno", name: "Cuaderno Nube", short_description: "Papel premium, 120 hojas.", price: 12, compare_at_price: null, currency: "USD", primary_image_url: null },
  ],
  featured_services: [
    { id: "s1", slug: "sesion", name: "Sesión 1:1", short_description: "Asesoría personalizada de 60 min.", pricing_type: "starting_from", price: 80, price_unit: null, primary_image_url: null },
    { id: "s2", slug: "taller", name: "Taller grupal", short_description: "Aprendé en grupo, cupos limitados.", pricing_type: "fixed", price: 35, price_unit: null, primary_image_url: null },
  ],
  featured_packages: [
    { id: "k1", slug: "plan-mes", name: "Plan Mensual", short_description: "4 sesiones + materiales.", price: 280, compare_at_price: 320, currency: "USD", primary_image_url: null, badge_label: "Popular" },
  ],
  testimonials: [
    { client_name: "María L.", client_title: "Clienta", client_avatar_url: null, content: "Un servicio impecable, volvería sin dudarlo.", rating: 5 },
    { client_name: "Diego R.", client_title: "Cliente", client_avatar_url: null, content: "La atención hizo toda la diferencia.", rating: 5 },
  ],
  faqs_preview: [
    { question: "¿Cómo reservo?", answer: "Desde el botón de arriba o la sección de contacto.", category: null },
    { question: "¿Hacen envíos?", answer: "Sí, a todo el país en 2–4 días hábiles.", category: null },
    { question: "¿Puedo reagendar?", answer: "Claro, hasta 24h antes sin costo.", category: null },
  ],
  is_demo: false,
};
