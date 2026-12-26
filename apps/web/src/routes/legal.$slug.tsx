import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { legalHead } from "@shared/seo/marketing.head";
import { currentLang } from "@shared/seo/lang";

// Ruta PÚBLICA (sin login) /legal/{slug} — páginas legales de la landing comercial. Lazy + aislada como la
// landing (marketing.css + react-markdown fuera del bundle del panel). Aesthetic landing (fondo oscuro).
const MarketingLegalPage = lazy(() => import("@raisen-marketing/components/legal/MarketingLegalPage"));

// Título neutral para cuando la página (contenido de la PLATAFORMA) se sirve enlazada desde el footer de un
// tenant: legalHead solo emite head en el host de marketing, así que en dominio de tenant heredaba "Núcleo".
const LEGAL_NEUTRAL: Record<string, { es: string; en: string }> = {
  privacidad: { es: "Política de Privacidad", en: "Privacy Policy" },
  terminos: { es: "Términos de Servicio", en: "Terms of Service" },
  cookies: { es: "Política de Cookies", en: "Cookie Policy" },
};
function neutralLegalHead(slug: string, lang: string) {
  const t = LEGAL_NEUTRAL[slug];
  const title = t ? t[lang === "en" ? "en" : "es"] : lang === "en" ? "Legal" : "Información legal";
  // noindex: es contenido de plataforma, no debe rankear bajo el dominio del tenant.
  return { meta: [{ title }, { property: "og:title", content: title }, { name: "robots", content: "noindex, follow" }] };
}

export const Route = createFileRoute("/legal/$slug")({
  loader: async () => ({ lang: currentLang() }),
  head: ({ params, loaderData }) => {
    const marketing = legalHead(params.slug);
    if ("meta" in marketing) return marketing; // host de marketing → branding NÚCLEO
    return neutralLegalHead(params.slug, loaderData?.lang ?? "es");
  },
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <Suspense fallback={<div className="min-h-screen bg-background" />}><MarketingLegalPage slug={slug} /></Suspense>;
}
