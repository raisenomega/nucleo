import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { reconDoc } from "@finance/presentation/pdf/recon-doc";
import { useReconciliation } from "@finance/application/useReconciliation.hook";
import { supabaseReconciliationRepository } from "@finance/infrastructure/supabase-reconciliation.repository";
import { supabaseBankAccountRepository } from "@finance/infrastructure/supabase-bank-account.repository";
import { ReconciliationBankPanel } from "@finance/presentation/ReconciliationBankPanel";
import { ReconciliationTaxPanel } from "@finance/presentation/ReconciliationTaxPanel";
import { ReconciliationRetentionPanel } from "@finance/presentation/ReconciliationRetentionPanel";
import { ReconciliationSummary } from "@finance/presentation/ReconciliationSummary";
import { ReconciliationHealth } from "@finance/presentation/ReconciliationHealth";
import { MonthClosurePanel } from "@finance/presentation/MonthClosurePanel"; // panel de cierre de mes (Ola 1.2a)
import { BankAccountForm } from "@finance/presentation/BankAccountForm";
import { BankDepositForm } from "@finance/presentation/BankDepositForm";
import { BankBalanceForm } from "@finance/presentation/BankBalanceForm";
import { BankImportSection } from "@finance/presentation/BankImportSection";
import type { RepoResult } from "@finance/domain/bank-account.types";
import { FinancialGate } from "@accounting/presentation/FinancialGate";

export const Route = createFileRoute("/_authenticated/reconciliation")({ component: ReconciliationPage });
type Modal = "account" | "deposit" | "balance" | null;

function ReconciliationPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7)); const [modal, setModal] = useState<Modal>(null);
  const m = useReconciliation(supabaseReconciliationRepository, supabaseBankAccountRepository, month);
  const { generating, exportPdf } = usePdfExport(); const brand = usePdfBrand(); const close = () => setModal(null);
  const submit = async (op: Promise<RepoResult>) => {
    try { const r = await op; if (!r.ok) { window.alert(r.error); return; } close(); }
    catch (e) { window.alert(e instanceof Error ? e.message : String(e)); }
  };

  if (!can("reconciliation", "view")) return <Navigate to="/dashboard" />;
  return (<FinancialGate section="Conciliación">
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("reconciliation")}</h1>
          <div className="flex items-center gap-2">
            {can("reconciliation", "fiscal") && (<button type="button" disabled={generating || !m.snapshot} onClick={() => { if (m.snapshot) void exportPdf(() => reconDoc(month, m.snapshot!, brand, t)); }} className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-xs font-bold disabled:opacity-50"><FileText className="h-4 w-4" /> {generating ? t("generatingPdf") : t("fiscalReport")}</button>)}
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-lg border border-border bg-background p-2 text-sm" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{t("reconciliationSubtitle")}</p>
      </div>
      {m.loading || !m.snapshot ? <p className="text-sm text-muted-foreground">{t("noData")}</p> : (
        <div className="space-y-6">
          <ReconciliationBankPanel bank={m.snapshot.bank} accounts={m.bankAccounts}
            onAddAccount={can("reconciliation", "create") ? () => setModal("account") : undefined}
            onDeposit={can("reconciliation", "create") ? () => setModal("deposit") : undefined}
            onRegisterBalance={can("reconciliation", "edit") ? () => setModal("balance") : undefined}
            onRemoveAccount={can("reconciliation", "delete") ? (id) => { if (window.confirm(`${t("delete")}?`)) void m.removeAccount(id); } : undefined} />
          <BankImportSection accounts={m.bankAccounts} canWrite={can("reconciliation", "create")} month={month} />
          {can("reconciliation", "fiscal") && (<>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <ReconciliationTaxPanel tax={m.snapshot.tax} /><ReconciliationSummary summary={m.snapshot.summary} />
            </div>
            <ReconciliationHealth health={m.snapshot.summary.health} />
            <ReconciliationRetentionPanel retention={m.snapshot.retention} />
            <MonthClosurePanel />
          </>)}
        </div>
      )}
      {modal === "account" && <BankAccountForm onCancel={close} onSubmit={(d) => void submit(m.addAccount(d))} />}
      {modal === "deposit" && <BankDepositForm accounts={m.bankAccounts} onCancel={close} onSubmit={(d) => void submit(m.addBankDeposit(d))} />}
      {modal === "balance" && <BankBalanceForm accounts={m.bankAccounts} onCancel={close} onSubmit={(d) => void submit(m.upsertBankBalance(d))} />}
    </div></FinancialGate>
  );
}
