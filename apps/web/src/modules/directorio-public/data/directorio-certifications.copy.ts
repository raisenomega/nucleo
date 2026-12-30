import type { DirLang } from "@directorio-public/data/copy";

// DIR-R22 · Copy de certificaciones/licencias (editor del pro + título de la sección pública).
export const DIR_CERT_COPY = {
  es: { title: "Certificaciones y licencias", name: "Nombre", issuer: "Emisor", add: "Agregar certificación", empty: "Aún no has agregado certificaciones.", del: "Eliminar", verified: "Verificada", namePh: "ej. CPA, PMP, licencia", issuerPh: "ej. junta o colegio emisor" },
  en: { title: "Certifications & licenses", name: "Name", issuer: "Issuer", add: "Add certification", empty: "No certifications added yet.", del: "Remove", verified: "Verified", namePh: "e.g. CPA, PMP, license", issuerPh: "e.g. issuing board" },
} as const;
export type DirCertCopy = (typeof DIR_CERT_COPY)[DirLang];
