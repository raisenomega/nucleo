import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { loadTokenSeo, tenantTokenHead } from "@shared/seo/tenant-token-head";
import { getContractByToken, type PublicContractResp } from "@orders/infrastructure/supabase-contract-share.repository";
import { PublicContractView } from "@orders/presentation/PublicContractView";

export const Route = createFileRoute("/contrato/$token")({ component: PublicContractPage, loader: () => loadTokenSeo(), head: ({ loaderData }) => tenantTokenHead(loaderData) });

// v2a.5 · Página pública (sin auth): el firmante ve su contrato branded por token. INFRA DORMIDA — nadie
// enlaza aquí todavía; v2a.6 la enciende (email + WhatsApp tras aceptar). tenantTokenHead cierra el indexado
// (noindex) Y emite la marca del tenant: robots.txt evita el rastreo; el meta evita que Google liste la URL.
// Fetch en useEffect (no en loader) a propósito: así el snapshot del contrato NUNCA pasa por el HTML de SSR,
// que es cacheable en la CDN — un documento por token no debe poder quedarse pegado en una caché compartida.
function PublicContractPage() {
  const { token } = Route.useParams();
  const [data, setData] = useState<PublicContractResp | null>(null);
  useEffect(() => { void getContractByToken(token).then(setData); }, [token]);
  if (!data) return <main className="flex min-h-screen items-center justify-center bg-background p-4 text-muted-foreground">…</main>;
  return <PublicContractView data={data} />;
}
