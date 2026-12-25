import type { CSSProperties } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ServicePageNotFound } from "@landing-public/presentation/service-pages/ServicePageNotFound";
import { ServicePageHero } from "@landing-public/presentation/service-pages/ServicePageHero";
import { ServiceUsesGrid } from "@landing-public/presentation/service-pages/ServiceUsesGrid";
import { ServiceSpecsBar } from "@landing-public/presentation/service-pages/ServiceSpecsBar";
import { ServiceFaqAccordion } from "@landing-public/presentation/service-pages/ServiceFaqAccordion";
import { auroraServiceSample } from "@landing/presentation/aurora-service-sample";
import "@landing-public/styles/landing.css";

// Preview de MUESTRA de una página de servicio (contenido ficticio Aurora, SIN tenant). noindex. La abren las
// tarjetas de la sección "Páginas de servicios" en la galería de estilos (/landing-preview/<estilo>). Colores neutros.
export const Route = createFileRoute("/landing-preview/servicio/$slug")({
  component: Page,
  head: () => ({ meta: [{ title: "Vista previa de servicio" }, { name: "robots", content: "noindex,nofollow" }] }),
});

const VARS = { "--tenant-primary-hsl": "243 75% 59%", "--tenant-accent-hsl": "188 94% 43%" } as CSSProperties;

function Page() {
  const { slug } = Route.useParams();
  const page = auroraServiceSample(slug);
  if (!page) return <ServicePageNotFound />;
  return (
    <div className="lp-root min-h-screen bg-background text-foreground" style={VARS}>
      <ServicePageHero hero={page.hero} />
      <ServiceUsesGrid uses={page.uses} />
      <ServiceSpecsBar specs={page.specs} />
      <ServiceFaqAccordion faq={page.faq} />
    </div>
  );
}
