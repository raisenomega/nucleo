import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { LegalSlugPage } from "@landing-public/presentation/legal/LegalSlugPage";

export const Route = createFileRoute("/legales/$slug")({ component: Page });

function Page() {
  const { slug } = Route.useParams();
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <PublicBrandProvider><LegalSlugPage slug={slug} /></PublicBrandProvider>;
}
