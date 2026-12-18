import { useMemo, useState } from "react";
import { DollarSign } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PlatformStripeConfigPanel } from "@admin/presentation/PlatformStripeConfigPanel";
import { PlatformTenantChips, type MainChip, type SubChip } from "@admin/presentation/PlatformTenantChips";
import { TenantBillingTable } from "@admin/presentation/TenantBillingTable";
import { TenantBillingModal } from "@admin/presentation/TenantBillingModal";
import { usePlatformTenants, type TenantBillingRow } from "@admin/application/usePlatformTenants.hook";

const EMAIL_SUBS: SubChip[] = ["email_basico", "email_equipo", "email_negocio", "email_extra"];
function filterRows(rows: readonly TenantBillingRow[], chip: MainChip, sub: SubChip): TenantBillingRow[] {
  if (chip !== "addon") return rows.filter((r) => r.planBase === chip);
  if (sub === "pack") return rows.filter((r) => r.packCode === "pack_enterprise");
  if (sub === "forense") return rows.filter((r) => r.forense);
  return []; // sub-chips de email: sin dato por-tenant aún (se cablea con el cobro)
}

// "Mis Ingresos" (superadmin): conector de cobro + cockpit por tenant (chips -> tabla -> modal).
export function PlatformIncomePage() {
  const { t } = useI18n();
  const { rows, loading, loadDetail, setLifecycle } = usePlatformTenants();
  const [chip, setChip] = useState<MainChip>("plan_starter");
  const [sub, setSub] = useState<SubChip>("pack");
  const [viewing, setViewing] = useState<string | null>(null);
  const shown = useMemo(() => filterRows(rows, chip, sub), [rows, chip, sub]);
  const emailEmpty = chip === "addon" && EMAIL_SUBS.includes(sub);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground"><DollarSign className="h-6 w-6 text-accent" />{t("saIngresos")}</h1>
        <p className="text-sm text-muted-foreground">{t("platformIncomeSubtitle")}</p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground">{t("platformStripeConnector")}</h2>
        <PlatformStripeConfigPanel />
      </section>

      <section className="space-y-3">
        <PlatformTenantChips chip={chip} sub={sub} onChip={setChip} onSub={setSub} />
        {loading ? <p className="text-sm text-muted-foreground">{t("bibliaLoading")}</p>
          : emailEmpty ? <p className="rounded-lg border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">{t("platformEmailAddonSoon")}</p>
          : <TenantBillingTable rows={shown} onView={setViewing} />}
      </section>

      {viewing && <TenantBillingModal tenantId={viewing} loadDetail={loadDetail} setLifecycle={setLifecycle} onClose={() => setViewing(null)} />}
    </div>
  );
}
