import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { loadTokenSeo, tenantTokenHead } from "@shared/seo/tenant-token-head";
import { useI18n } from "@shared/i18n";
import { getQuoteByToken, type PublicQuoteResp } from "@quotes/infrastructure/supabase-public-quote.repository";
import { QuoteApprovalView } from "@quotes/presentation/QuoteApprovalView";

export const Route = createFileRoute("/aprobar/$token")({
  component: ApprovalPage, loader: () => loadTokenSeo(), head: ({ loaderData }) => tenantTokenHead(loaderData),
});

// Página pública (sin auth) donde el cliente ve y responde la cotización por token.
function ApprovalPage() {
  const { token } = Route.useParams();
  const { t } = useI18n();
  const [data, setData] = useState<PublicQuoteResp | null>(null);
  useEffect(() => { void getQuoteByToken(token).then(setData); }, [token]);

  const wrap = "min-h-screen bg-background text-foreground flex items-center justify-center p-4 text-center";
  if (!data) return <main className={wrap}>{t("loadingQuote")}</main>;
  if (data.status === "valid") return <QuoteApprovalView token={token} data={data} />;

  const name = data.tenant_display_name ?? ""; const phone = data.tenant_contact_phone ?? null;
  const main = data.status === "expired" ? t("quoteLinkExpired")
    : data.status === "used" ? t("quoteAlreadyResponded")
    : data.status === "rate_limited" ? t("tooManyRequests")
    : t("quoteNotFound");
  const contact = phone && data.status === "expired" ? t("quoteLinkExpiredContact", { name, phone })
    : phone && data.status === "used" ? t("quoteAlreadyRespondedContact", { name, phone }) : null;
  return (
    <main className={wrap}>
      <div className="max-w-md space-y-2">
        <p className="text-lg font-bold text-primary">{main}</p>
        {contact && <p className="text-muted-foreground">{contact}</p>}
      </div>
    </main>
  );
}
