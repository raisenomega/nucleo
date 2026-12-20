import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { loadTokenSeo, tenantTokenHead } from "@shared/seo/tenant-token-head";
import { useI18n } from "@shared/i18n";
import { openAuditShare, type AuditShareResp } from "@forense/presentation/forense-share-public";
import { AuditSharedView } from "@forense/presentation/AuditSharedView";

export const Route = createFileRoute("/audit-shared/$token")({
  component: AuditSharedPage, loader: () => loadTokenSeo(), head: ({ loaderData }) => tenantTokenHead(loaderData),
});

// Página pública (sin auth): el auditor externo del tenant ve el paquete del mes por token. White-label por host.
// forense_share_open verifica el hash, registra el acceso con IP y honra revocado/vencido (fail-safe).
function AuditSharedPage() {
  const { token } = Route.useParams();
  const { t } = useI18n();
  const [data, setData] = useState<AuditShareResp | null>(null);
  useEffect(() => { void openAuditShare(token).then(setData); }, [token]);
  if (!data) return <main className="flex min-h-screen items-center justify-center bg-background p-4 text-muted-foreground">{t("auditSharedLoading")}</main>;
  return <AuditSharedView data={data} />;
}
