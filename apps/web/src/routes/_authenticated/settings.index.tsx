import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useAdmin } from "@admin/application/useAdmin.hook";
import { supabaseAdminRepository } from "@admin/infrastructure/supabase-admin.repository";
import { AdminTeamTab } from "@admin/presentation/AdminTeamTab";
import { AdminCategoriesTab } from "@admin/presentation/AdminCategoriesTab";
import { AdminSettingsTab } from "@admin/presentation/AdminSettingsTab";
import { CostingMethodCard } from "@admin/presentation/CostingMethodCard";
import { GlToggleCard } from "@admin/presentation/GlToggleCard";
import { MyBusinessCard } from "@admin/presentation/MyBusinessCard";
import { GpsRealtimeToggleCard } from "@admin/presentation/GpsRealtimeToggleCard";
import { FulfillmentToggleCard } from "@admin/presentation/FulfillmentToggleCard";
import { AdminBrandTab } from "@admin/presentation/AdminBrandTab";
import { AdminThemesTab } from "@admin/presentation/AdminThemesTab";
import { AccountingAuditTab } from "@admin/presentation/AccountingAuditTab";
import { MfaEnrollment } from "@identity/presentation/MfaEnrollment";
import { ConnectorsSection } from "@connectors/presentation/ConnectorsSection";
import { ConnectorResultBanner } from "@connectors/presentation/ConnectorResultBanner";
import { useSession } from "@shared/providers/SessionProvider";

export const Route = createFileRoute("/_authenticated/settings/")({
  component: SettingsPage,
  validateSearch: (s: Record<string, unknown>): { tab?: string; connector?: string; cstatus?: string; reason?: string } =>
    ({ tab: typeof s.tab === "string" ? s.tab : undefined, connector: typeof s.connector === "string" ? s.connector : undefined,
      cstatus: typeof s.status === "string" ? s.status : undefined, reason: typeof s.reason === "string" ? s.reason : undefined }),
});

type Tab = "team" | "categories" | "general" | "brand" | "themes" | "audit" | "security" | "connectors";

function SettingsPage() {
  const { t, locale } = useI18n();
  const { can, plan } = useModuleAccess();
  const m = useAdmin(supabaseAdminRepository);
  const { session } = useSession();
  const { tab: urlTab, connector, cstatus, reason } = Route.useSearch();
  // Gate de PLAN (CERT #14/#13): Bitácora=accounting (Pro); Conectores + toggles GL/Costeo/GPS/Fulfillment=Pro, ocultos p/Starter. plan null=fail-open.
  const isCeo = can("settings", "edit"), seesAudit = can("accounting", "view"), proUp = plan !== "plan_starter";
  const okTab = (u?: string) => !!u && ["team", "categories", "general", "brand", "themes", "audit", "security", "connectors"].includes(u) && (isCeo || !["team", "general", "brand", "themes", "audit", "connectors"].includes(u)) && (u !== "audit" || seesAudit) && (u !== "connectors" || proUp);
  const [tab, setTab] = useState<Tab>(okTab(urlTab) ? (urlTab as Tab) : (isCeo ? "team" : "categories"));

  if (!can("settings", "view")) return <Navigate to="/dashboard" />;

  const tabs: { id: Tab; label: string; show: boolean }[] = [
    { id: "team", label: t("team"), show: isCeo },
    { id: "categories", label: t("categories"), show: true },
    { id: "general", label: t("generalSettings"), show: isCeo },
    { id: "brand", label: t("templatesTab"), show: isCeo },
    { id: "themes", label: t("themesTab"), show: isCeo },
    { id: "audit", label: "Bitácora", show: isCeo && seesAudit },
    { id: "security", label: t("mfaTitle"), show: true },
    { id: "connectors", label: locale === "es" ? "Conectores" : "Connectors", show: isCeo && proUp },
  ];
  return (
    <div className="space-y-6 p-4 md:p-8">
      <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("settings")}</h1>
      <div className="flex flex-wrap gap-2 border-b border-border">
        {tabs.filter((x) => x.show).map((x) => (
          <button key={x.id} type="button" onClick={() => setTab(x.id)}
            className={`px-4 py-2 text-sm font-bold ${tab === x.id ? "border-b-2 border-foreground text-foreground" : "text-muted-foreground"}`}>{x.label}</button>
        ))}
      </div>
      {cstatus && <ConnectorResultBanner status={cstatus} connector={connector} reason={reason} />}
      {tab === "team" && isCeo && <AdminTeamTab team={m.team} onInvite={m.invite} onStatus={m.setStatus} onRole={m.changeRole} onResend={m.resendAccess} />}
      {tab === "categories" && <AdminCategoriesTab categories={m.categories} onSave={m.saveCategory} onToggle={m.toggleCategory} onCount={m.countCategoryUsage} onDelete={m.deleteCategory} />}
      {tab === "general" && isCeo && <div className="columns-1 md:columns-2 xl:columns-3 gap-5 [&>*]:mb-5 [&>*]:break-inside-avoid"><MyBusinessCard /><AdminSettingsTab settings={m.settings} onSave={m.upsertSetting} />{proUp && <><GlToggleCard /><CostingMethodCard /><GpsRealtimeToggleCard /><FulfillmentToggleCard /></>}</div>}
      {tab === "brand" && isCeo && <AdminBrandTab tenantId={session?.tenantId ?? ""} settings={m.settings} onSaveSetting={m.upsertSetting} />}
      {tab === "themes" && isCeo && <AdminThemesTab tenantId={session?.tenantId ?? ""} />}
      {tab === "audit" && isCeo && seesAudit && <AccountingAuditTab />}
      {tab === "security" && <MfaEnrollment />}
      {tab === "connectors" && isCeo && proUp && <ConnectorsSection />}
    </div>
  );
}
