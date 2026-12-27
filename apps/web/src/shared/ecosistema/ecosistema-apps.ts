import { BookUser, Calculator, Landmark, ScrollText, type LucideIcon } from "lucide-react";
import type { Locale } from "@shared/i18n/translations.keys";

// App del ecosistema Raisen. `icon` = ícono lucide; `img` = ruta a un SVG propio (OMEGA/HUB).
// `live=false` => "Próximamente" (deshabilitada). NÚCLEO no se incluye (ya estás dentro).
export type EcosistemaApp = {
  id: string;
  name: string;
  icon?: LucideIcon;
  img?: string;
  url: string;
  tagline: Record<Locale, string>;
  live: boolean;
};

export const ECOSISTEMA_APPS: EcosistemaApp[] = [
  { id: "omega", name: "OMEGA", img: "/icons/omega.svg", url: "https://www.omegaraisen.agency",
    tagline: { es: "Marketing con IA", en: "AI marketing" }, live: true },
  { id: "hub", name: "HUB", img: "/icons/hub.svg", url: "https://www.hub-raisen.com",
    tagline: { es: "Centro del ecosistema", en: "Ecosystem hub" }, live: true },
  { id: "cpa", name: "Portal CPA", icon: Calculator, url: "https://cpa.nucleoraisen.com",
    tagline: { es: "Tu firma contable", en: "Your accounting firm" }, live: false },
  { id: "decretos", name: "Decretos", icon: ScrollText, url: "https://decretos.nucleoraisen.com",
    tagline: { es: "Exención fiscal", en: "Tax exemption" }, live: false },
  { id: "legado", name: "Legado", icon: Landmark, url: "https://legado.nucleoraisen.com",
    tagline: { es: "Vende tu negocio", en: "Sell your business" }, live: false },
  { id: "directorio", name: "Directorio", icon: BookUser, url: "https://directorio.nucleoraisen.com",
    tagline: { es: "Directorio de negocios", en: "Business directory" }, live: false },
];

export const ECOSISTEMA_LABELS: Record<Locale, { title: string; soon: string }> = {
  es: { title: "Ecosistema", soon: "Pronto" },
  en: { title: "Ecosystem", soon: "Soon" },
};
