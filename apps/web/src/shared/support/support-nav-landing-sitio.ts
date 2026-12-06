import type { NavSub } from "@shared/support/support-nav-types";

// LANDING · Estructura del sitio (3 páginas, gate settings:edit). Configuración del sitio (/config): 6 secciones
// acordeón + 1 botón Guardar global. Páginas de servicio (/service-pages): crear + editor de 6 secciones.
// Categorías (/categories): crear/editar con tipo producto/servicio/ambos.
const S = "settings";
export const LANDING_SITIO_SUBS: NavSub[] = [
  { key: "hero", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgHero" },
  { key: "metaSeo", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgMeta" },
  { key: "contactSection", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgContact" },
  { key: "socialSection", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgSocial" },
  { key: "sectionTitlesSection", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgSections" },
  { key: "catalogPageSection", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgCatalog" },
  { key: "save", to: "/settings/landing/config", mod: S, parent: "landingSiteSettings", hint: "subLaCfgSave" },
  { key: "spCreate", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpCreate" },
  { key: "spSecHero", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpHero" },
  { key: "spSecUses", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpUses" },
  { key: "spSecSpecs", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpSpecs" },
  { key: "spSecFaq", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpFaq" },
  { key: "spSecForm", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpForm" },
  { key: "spSecSeo", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpSeo" },
  { key: "duplicate", to: "/settings/landing/service-pages", mod: S, parent: "landingServicePages", hint: "subLaSpDuplicate" },
  { key: "newCategory", to: "/settings/landing/categories", mod: S, parent: "landingCategories", hint: "subLaCatNew" },
  { key: "categoryType", to: "/settings/landing/categories", mod: S, parent: "landingCategories", hint: "subLaCatType" },
];

export const LANDING_SITIO_SYNONYMS: Partial<Record<string, string[]>> = {
  hero: ["portada", "cabecera", "banner principal", "encabezado de la web", "imagen principal del sitio", "portada en ingles", "titulo en ingles", "hero bilingue", "traducir la portada"],
  metaSeo: ["seo", "metadatos", "posicionamiento", "og image", "compartir en redes", "palabras clave"],
  contactSection: ["contacto", "telefono publico", "whatsapp", "direccion", "horario de atencion"],
  socialSection: ["redes sociales", "facebook instagram", "schema", "ubicacion geografica", "tipo de negocio"],
  sectionTitlesSection: ["titulos de secciones", "textos de la home", "encabezados de inicio", "titulos de seccion en ingles", "traducir la home", "secciones bilingues"],
  catalogPageSection: ["pagina de catalogo", "titulo del catalogo", "titulo del catalogo en ingles", "catalogo bilingue"],
  spCreate: ["crear pagina de servicio", "nueva pagina de servicio", "landing de servicio"],
  duplicate: ["duplicar pagina", "copiar pagina de servicio", "activar o desactivar pagina"],
  newCategory: ["nueva categoria", "crear categoria", "categorias del catalogo", "categoria en ingles", "traducir categoria", "categoria bilingue"],
  categoryType: ["tipo de categoria", "categoria de producto o servicio"],
};
