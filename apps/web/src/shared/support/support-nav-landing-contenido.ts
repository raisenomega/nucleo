import type { NavSub } from "@shared/support/support-nav-types";

// LANDING · Contenido (3 páginas, gate settings:edit). Testimonios (/testimonials): alta con estrellas.
// FAQs (/faqs): pregunta/respuesta + meta. Formularios de pedido (/order-forms): constructor con paleta de
// campos, panel de ajustes, opciones con precio, lógica condicional y términos.
const S = "settings";
const OF = "landingOrderForms";
export const LANDING_CONTENIDO_SUBS: NavSub[] = [
  { key: "newTestimonial", to: "/settings/landing/testimonials", mod: S, parent: "testimonials", hint: "subLaTestNew" },
  { key: "rating", to: "/settings/landing/testimonials", mod: S, parent: "testimonials", hint: "subLaTestRating" },
  { key: "featured", to: "/settings/landing/testimonials", mod: S, parent: "testimonials", hint: "subLaTestMeta" },
  { key: "newFaq", to: "/settings/landing/faqs", mod: S, parent: "faqs", hint: "subLaFaqNew" },
  { key: "category", to: "/settings/landing/faqs", mod: S, parent: "faqs", hint: "subLaFaqMeta" },
  { key: "ofCreate", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfCreate" },
  { key: "ofMakeDefault", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfDefault" },
  { key: "ofBasic", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfAddField" },
  { key: "ofAdvanced", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfAdvanced" },
  { key: "ofFieldSettings", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfSettings" },
  { key: "ofOptions", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfOptions" },
  { key: "ofCondToggle", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfConditional" },
  { key: "tcButton", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfTerms" },
  { key: "save", to: "/settings/landing/order-forms", mod: S, parent: OF, hint: "subLaOfSave" },
];

export const LANDING_CONTENIDO_SYNONYMS: Partial<Record<string, string[]>> = {
  newTestimonial: ["nuevo testimonio", "agregar reseña", "opinion de cliente", "review", "testimonio en ingles", "traducir testimonio", "testimonio bilingue", "version en ingles"],
  rating: ["calificacion", "estrellas", "puntuacion del testimonio"],
  newFaq: ["nueva pregunta frecuente", "agregar faq", "pregunta y respuesta", "faq en ingles", "traducir pregunta", "faq bilingue"],
  category: ["categoria de la faq", "agrupar preguntas"],
  ofCreate: ["crear formulario de pedido", "nuevo formulario", "order form", "formulario de compra"],
  ofMakeDefault: ["formulario predeterminado", "formulario por defecto", "duplicar formulario"],
  ofBasic: ["agregar campo", "campos del formulario", "texto email telefono", "lista opcion casilla"],
  ofAdvanced: ["campos avanzados", "fecha direccion archivo", "proximamente"],
  ofFieldSettings: ["ajustes del campo", "etiqueta obligatorio", "configurar campo"],
  ofOptions: ["opciones del campo", "opciones con precio", "lista de opciones"],
  ofCondToggle: ["logica condicional", "mostrar campo si", "campo condicional"],
  tcButton: ["terminos del formulario", "terminos y condiciones", "plantilla de terminos"],
};
