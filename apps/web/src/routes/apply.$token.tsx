import { createFileRoute } from "@tanstack/react-router";
import { loadTokenSeo, tenantTokenHead } from "@shared/seo/tenant-token-head";
import { PublicOpeningPage } from "@hr/presentation/PublicOpeningPage";

export const Route = createFileRoute("/apply/$token")({ component: Page, loader: () => loadTokenSeo(), head: ({ loaderData }) => tenantTokenHead(loaderData) });

// Ruta PÚBLICA (sin auth): el candidato aplica a la vacante por su public_token.
function Page() {
  const { token } = Route.useParams();
  return <PublicOpeningPage token={token} />;
}
