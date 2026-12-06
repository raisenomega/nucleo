import type { NavSub } from "@shared/support/support-nav-types";

// LANDING · Catálogo (3 páginas, gate settings:edit). Productos (/products): modal con básico/precio/inventario/
// imágenes/destacados/SEO/CTA (requiere categoría). Servicios (/services): precio por tipo, precios avanzados,
// duración, hero propio, imágenes, SEO, CTA. Paquetes (/packages): modo simple/bundle, incluidos, features.
const S = "settings";
const P = "products", SV = "services", PK = "packages";
export const LANDING_CATALOGO_SUBS: NavSub[] = [
  { key: "newProduct", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdNew" },
  { key: "prodPrice", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdPrice" },
  { key: "prodStock", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdStock" },
  { key: "prodImages", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdImages" },
  { key: "prodHighlights", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdHighlights" },
  { key: "prodSeo", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdSeo" },
  { key: "prodCta", to: "/settings/landing/products", mod: S, parent: P, hint: "subLaProdCta" },
  { key: "newService", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcNew" },
  { key: "svcPricing", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcPricing" },
  { key: "svcAdvPrice", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcAdvPrice" },
  { key: "svcDuration", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcDuration" },
  { key: "svcHero", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcHero" },
  { key: "svcImages", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcImages" },
  { key: "svcSeo", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcSeo" },
  { key: "svcCta", to: "/settings/landing/services", mod: S, parent: SV, hint: "subLaSvcCta" },
  { key: "newPackage", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgNew" },
  { key: "pkgMode", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgMode" },
  { key: "pkgPrice", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgPrice" },
  { key: "pkgProducts", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgProducts" },
  { key: "pkgServices", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgServices" },
  { key: "pkgFeatures", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgFeatures" },
  { key: "pkgImages", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgImages" },
  { key: "pkgSeo", to: "/settings/landing/packages", mod: S, parent: PK, hint: "subLaPkgSeo" },
];

export const LANDING_CATALOGO_SYNONYMS: Partial<Record<string, string[]>> = {
  newProduct: ["nuevo producto", "crear producto", "agregar producto a la tienda", "vender un producto", "producto en ingles", "traducir producto", "producto bilingue", "descripcion en ingles"],
  prodPrice: ["precio del producto", "precio comparativo", "moneda", "impuesto del producto", "iva producto"],
  prodStock: ["stock del producto", "inventario del producto", "controlar existencias", "vincular a inventario"],
  prodImages: ["fotos del producto", "imagen del producto", "galeria del producto", "video del producto"],
  prodHighlights: ["destacados del producto", "puntos destacados", "beneficios del producto"],
  prodSeo: ["seo del producto", "meta del producto", "orden del producto", "producto destacado", "seo del producto en ingles", "meta en ingles"],
  prodCta: ["boton de compra del producto", "texto del boton producto", "formulario de pedido del producto"],
  newService: ["nuevo servicio", "crear servicio", "agregar servicio", "vender un servicio", "servicio en ingles", "traducir servicio", "servicio bilingue", "descripcion en ingles"],
  svcPricing: ["tipo de precio del servicio", "precio por hora", "cotizacion requerida", "unidad de precio"],
  svcAdvPrice: ["precios avanzados del servicio", "tarifas por frecuencia", "niveles", "add-ons", "complementos"],
  svcDuration: ["duracion del servicio", "minutos", "requiere agendar", "reservar cita"],
  svcHero: ["hero del servicio", "portada del servicio", "mini landing del servicio"],
  svcImages: ["fotos del servicio", "imagen del servicio", "galeria del servicio"],
  svcSeo: ["seo del servicio", "meta del servicio", "orden del servicio"],
  svcCta: ["boton del servicio", "texto del boton servicio", "suscribirse o pedir"],
  newPackage: ["nuevo paquete", "crear paquete", "combo", "bundle", "paquete en ingles", "traducir paquete", "paquete bilingue", "descripcion en ingles"],
  pkgMode: ["paquete simple o bundle", "modo del paquete", "agrupar productos", "precio plano"],
  pkgPrice: ["precio del paquete", "badge del paquete", "etiqueta mas popular"],
  pkgProducts: ["productos incluidos", "productos del paquete", "items del combo"],
  pkgServices: ["servicios incluidos", "servicios del paquete", "sesiones incluidas"],
  pkgFeatures: ["caracteristicas del paquete", "que incluye el paquete", "features"],
  pkgImages: ["fotos del paquete", "imagen del paquete", "galeria del paquete"],
  pkgSeo: ["seo del paquete", "meta del paquete", "orden del paquete", "seo del paquete en ingles", "meta en ingles"],
};
