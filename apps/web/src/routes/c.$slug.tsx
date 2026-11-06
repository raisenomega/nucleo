import { createFileRoute, notFound } from "@tanstack/react-router";
import { currentHost } from "@shared/seo/host";
import { jsonForScript } from "@shared/lib/json-for-script";
import { getCampaignPage } from "@campaigns/infrastructure/campaigns-public.repository";
import { campaignJsonLd } from "@campaigns/infrastructure/campaign-jsonld";
import { CampaignPageView } from "@campaigns/presentation/CampaignPageView";
import type { CampaignPageData } from "@campaigns/domain/campaign.types";

type LD = { data: CampaignPageData | null; preview: boolean; slug: string; host: string };

// og:image cae al fondo del hero si no hay og_image_url propio.
function heroImage(d: CampaignPageData): string {
  const bg = d.blocks.find((b) => b.blockType === "hero")?.contentEs?.background_image_url;
  return typeof bg === "string" ? bg : "";
}

// Head white-label (SIN marca NÚCLEO). robots: publicada→index; preview o borrador→noindex (nunca indexar borradores).
function campaignHead(ld: LD | undefined) {
  if (!ld?.data) return {};
  const p = ld.data.page; const title = p.seoTitle ?? p.name; const desc = p.seoDescription ?? "";
  const canonical = `https://${ld.host}/c/${p.slug}`; const img = p.ogImageUrl || heroImage(ld.data);
  const robots = ld.preview || !p.isPublished ? "noindex, nofollow" : "index, follow";
  const meta: Record<string, string>[] = [
    { title }, { name: "description", content: desc }, { name: "robots", content: robots },
    { property: "og:type", content: "website" }, { property: "og:url", content: canonical },
    { property: "og:title", content: title }, { property: "og:description", content: desc },
    { name: "twitter:card", content: "summary_large_image" }, { name: "twitter:title", content: title }, { name: "twitter:description", content: desc },
  ];
  if (img) { meta.push({ property: "og:image", content: img }); meta.push({ name: "twitter:image", content: img }); }
  // JSON-LD (FAQPage + Service) para SEO/AEO/GEO — solo si la página está publicada (no filtrar borradores).
  const scripts = p.isPublished ? campaignJsonLd(ld.data, ld.host).map((s) => ({ type: "application/ld+json", children: jsonForScript(s) })) : [];
  return { meta, links: [{ rel: "canonical", href: canonical }], scripts };
}

// Ruta pública SSR ACOTADA: el loader corre server-side y solo lee page+blocks+tema (no toca PublicLandingRoot).
export const Route = createFileRoute("/c/$slug")({
  // preview OPCIONAL: solo se incluye en la URL cuando ?preview=true. Antes se devolvía siempre
  // { preview:false } → TanStack redirigía (307) la URL limpia a ?preview=false, y Googlebot veía un
  // redirect + mismatch de canonical → "no indexada". La URL limpia debe servir 200 directo.
  validateSearch: (s: Record<string, unknown>): { preview?: true } => (s.preview === true || s.preview === "true" ? { preview: true } : {}),
  loaderDeps: ({ search }) => ({ preview: search.preview === true }),
  loader: async ({ params, deps }): Promise<LD> => {
    const data = await getCampaignPage(currentHost(), params.slug, deps.preview);
    if (!data && !deps.preview) throw notFound();
    return { data, preview: deps.preview, slug: params.slug, host: currentHost() };
  },
  head: ({ loaderData }) => campaignHead(loaderData),
  component: Page,
});

function Page() {
  const { data, preview, slug } = Route.useLoaderData();
  return <CampaignPageView initial={data} preview={preview} slug={slug} />;
}
