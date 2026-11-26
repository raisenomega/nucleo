import type { LegalKey } from "@landing/domain/legal.types";

// Plantilla genérica de arranque para "cargar plantilla". NO es texto legal real; el dueño la reescribe.
const TITLE: Record<LegalKey, { es: string; en: string }> = {
  terms: { es: "Términos y Condiciones", en: "Terms and Conditions" },
  privacy: { es: "Política de Privacidad", en: "Privacy Policy" },
  data: { es: "Protección de Datos", en: "Data Protection" },
  refund: { es: "Política de Devolución", en: "Refund Policy" },
};
const SECS: Record<LegalKey, { es: string[]; en: string[] }> = {
  terms: {
    es: ["Aceptación", "Servicios", "Precios y pagos", "Cancelaciones", "Responsabilidad", "Ley aplicable (Puerto Rico)", "Contacto"],
    en: ["Acceptance", "Services", "Prices and payments", "Cancellations", "Liability", "Governing law (Puerto Rico)", "Contact"],
  },
  privacy: {
    es: ["Datos que recopilamos", "Uso de los datos", "Cookies", "Retención", "Divulgación", "Sus derechos", "Contacto"],
    en: ["Data we collect", "Use of data", "Cookies", "Retention", "Disclosure", "Your rights", "Contact"],
  },
  data: {
    es: ["Responsable del tratamiento", "Qué datos tratamos", "Finalidad y base", "Conservación", "Seguridad", "Sus derechos (DACO)", "Contacto"],
    en: ["Data controller", "What data we process", "Purpose and basis", "Retention", "Security", "Your rights (DACO)", "Contact"],
  },
  refund: {
    es: ["Cancelación antes de iniciar", "Servicios ya iniciados", "Membresías", "Productos", "Cómo solicitar", "Contacto"],
    en: ["Cancellation before start", "Services already started", "Memberships", "Products", "How to request", "Contact"],
  },
};

export function legalTemplate(key: LegalKey, lang: "es" | "en"): string {
  const note = lang === "es"
    ? "> **Plantilla genérica — personalízala antes de publicar.** No constituye asesoría legal."
    : "> **Generic template — customize before publishing.** This is not legal advice.";
  const body = SECS[key][lang].map((s, i) => `## ${i + 1}. ${s}\n\n_[...]_`).join("\n\n");
  return `# ${TITLE[key][lang]}\n\n${note}\n\n${body}`;
}
