// Muestra Aurora de una página de servicio para /landing-preview/servicio/$slug (noindex, SIN tenant). Contenido
// 100% ficticio del negocio demo "Aurora Studio" — no toca datos de ningún tenant. Alimenta las tarjetas de la galería.
import type { ServicePage, SpUse, SpSpec, SpFaq, SpRequestForm, SpSeo } from "@landing-public/domain/service-page.types";

const IMG = (n: number) => `/landing-samples/aurora/aurora-${n}.jpg`;

const USES: SpUse[] = [
  { icon: "Sparkles", title_es: "A tu medida", title_en: "Made to measure", description_es: "Cada proyecto se diseña según tu espacio y estilo.", description_en: "Every project is designed to your space and style." },
  { icon: "Leaf", title_es: "Materiales nobles", title_en: "Fine materials", description_es: "Insumos sostenibles y duraderos, elegidos a mano.", description_en: "Sustainable, lasting materials, hand-picked." },
  { icon: "Heart", title_es: "Bienestar primero", title_en: "Wellbeing first", description_es: "Pensado para tu confort del día a día.", description_en: "Built for your everyday comfort." },
];
const SPECS: SpSpec[] = [
  { icon: "Clock", label_es: "Entrega", label_en: "Delivery", value_es: "2–4 semanas", value_en: "2–4 weeks" },
  { icon: "Shield", label_es: "Garantía", label_en: "Warranty", value_es: "12 meses", value_en: "12 months" },
  { icon: "Truck", label_es: "Cobertura", label_en: "Coverage", value_es: "Todo el país", value_en: "Nationwide" },
];
const FAQ: SpFaq[] = [
  { category_es: "Básicos", category_en: "Basics", question_es: "¿Cómo empiezo?", question_en: "How do I start?", answer_es: "Agenda una consulta desde el formulario de contacto.", answer_en: "Book a consultation from the contact form." },
  { category_es: "Básicos", category_en: "Basics", question_es: "¿Hacen envíos?", question_en: "Do you ship?", answer_es: "Sí, a todo el país en 2–4 días hábiles.", answer_en: "Yes, nationwide in 2–4 business days." },
  { category_es: "Avanzados", category_en: "Advanced", question_es: "¿Puedo personalizar?", question_en: "Can I customize?", answer_es: "Totalmente: cada detalle se ajusta a tu medida.", answer_en: "Fully — every detail is made to measure." },
];
const FORM: SpRequestForm = { title_es: "Solicita información", title_en: "Request info", submit_label_es: "Enviar", submit_label_en: "Send", success_title_es: "¡Gracias!", success_title_en: "Thanks!", success_message_es: "Te contactaremos pronto.", success_message_en: "We'll be in touch soon.", fields: [] };
const SEO: SpSeo = { meta_title_es: "", meta_title_en: "", meta_description_es: "", meta_description_en: "", keywords_es: "", keywords_en: "", og_image: null, canonical_path: "" };

const META: Record<string, { es: string; en: string; sub: string; subEn: string; badge: string; img: number }> = {
  "jardin-vertical": { es: "Jardín Vertical", en: "Vertical Garden", sub: "Diseño e instalación de muros verdes a medida.", subEn: "Custom green-wall design and installation.", badge: "Destacado", img: 2 },
  "spa-en-casa": { es: "Spa en Casa", en: "Spa at Home", sub: "Rituales de bienestar con productos Aurora.", subEn: "Wellness rituals with Aurora products.", badge: "", img: 4 },
  "regalos-corporativos": { es: "Regalos Corporativos", en: "Corporate Gifts", sub: "Sets personalizados para tu equipo o clientes.", subEn: "Custom sets for your team or clients.", badge: "Nuevo", img: 5 },
};

export function auroraServiceSample(slug: string): ServicePage | null {
  const m = META[slug];
  if (!m) return null;
  return {
    slug, uses: USES, specs: SPECS, faq: FAQ, requestForm: FORM, seo: SEO,
    hero: { badge_es: m.badge, badge_en: m.badge, title_es: m.es, title_en: m.en, subtitle_es: m.sub, subtitle_en: m.subEn, image_url: IMG(m.img), image_alt_es: m.es, image_alt_en: m.en },
  };
}
