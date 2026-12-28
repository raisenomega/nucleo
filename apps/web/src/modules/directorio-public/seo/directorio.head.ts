import { seoHead } from "@shared/seo/seo-head";

// Head del subdominio directorio.nucleoraisen.com (canonical al propio host). No emite marca de tenant.
export function directorioHead() {
  const { meta, links } = seoHead({
    title: "Directorio NÚCLEO — Profesionales de Puerto Rico",
    description: "Conecta con CPA, abogados, tasadores, corredores de seguros, notarios y más profesionales verificados de Puerto Rico.",
    path: "/",
  });
  return { meta, links };
}
