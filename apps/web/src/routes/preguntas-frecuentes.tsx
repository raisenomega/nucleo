import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { getPublicFaqs, type PublicFaqsResp } from "@landing-public/infrastructure/public-faqs.repository";
import { PublicFaqsView } from "@landing-public/presentation/PublicFaqsView";
import { loadTenantSeo, tenantPageHead } from "@shared/seo/tenant-page-head";
import { currentLang } from "@shared/seo/lang";

export const Route = createFileRoute("/preguntas-frecuentes")({
  loader: async () => ({ tenantSeo: await loadTenantSeo(), lang: currentLang() }),
  head: ({ loaderData }) => tenantPageHead(loaderData?.lang === "en" ? "FAQ" : "Preguntas frecuentes", loaderData?.tenantSeo),
  component: PublicFaqsPage,
});

// Página pública (sin auth) con todas las FAQs del tenant, resuelto por hostname. Enlazada desde el landing.
function PublicFaqsPage() {
  const { locale } = useI18n();
  const [data, setData] = useState<PublicFaqsResp | null>(null);
  useEffect(() => {
    void getPublicFaqs(locale).then((d) => {
      setData(d);
      if (d.status === "valid" && d.tenant?.display_name) document.title = `Preguntas frecuentes | ${d.tenant.display_name}`;
    });
  }, [locale]);
  if (!data) return <main className="flex min-h-screen items-center justify-center bg-background p-4 text-muted-foreground">…</main>;
  return <PublicFaqsView data={data} />;
}
