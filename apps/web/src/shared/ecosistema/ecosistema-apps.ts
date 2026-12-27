import { Calculator, Landmark, ScrollText, type LucideIcon } from "lucide-react";
import type { Locale } from "@shared/i18n/translations.keys";

// App hermana del ecosistema Raisen. El nombre es marca propia del producto (no se traduce);
// el tagline sí es bilingüe. `live=false` => se muestra como "Próximamente" (deshabilitada).
export type EcosistemaApp = {
  id: string;
  name: string;
  icon: LucideIcon;
  url: string;
  tagline: Record<Locale, string>;
  live: boolean;
};

// NÚCLEO NO se incluye: si estás aquí, ya estás dentro (sería redundante). Solo los 3 hermanos.
export const ECOSISTEMA_APPS: EcosistemaApp[] = [
  {
    id: "cpa",
    name: "Portal CPA",
    icon: Calculator,
    url: "https://cpa.nucleoraisen.com",
    tagline: { es: "Tu firma contable, digital", en: "Your accounting firm, digital" },
    live: false,
  },
  {
    id: "decretos",
    name: "Decretos Advisor",
    icon: ScrollText,
    url: "https://decretos.nucleoraisen.com",
    tagline: { es: "Decretos de exención fiscal", en: "Tax exemption decrees" },
    live: false,
  },
  {
    id: "legado",
    name: "Legado",
    icon: Landmark,
    url: "https://legado.nucleoraisen.com",
    tagline: { es: "Vende o hereda tu negocio", en: "Sell or pass on your business" },
    live: false,
  },
];

export const ECOSISTEMA_LABELS: Record<Locale, { title: string; soon: string; close: string }> = {
  es: { title: "Ecosistema Raisen", soon: "Pronto", close: "Cerrar" },
  en: { title: "Raisen Ecosystem", soon: "Soon", close: "Close" },
};
