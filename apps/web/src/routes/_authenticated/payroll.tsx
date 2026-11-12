import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { usePayroll } from "@finance/application/usePayroll.hook";
import { useExternalWorkers } from "@finance/application/useExternalWorkers.hook";
import { supabasePayrollRepository } from "@finance/infrastructure/supabase-payroll.repository";
import { supabaseExternalWorkerRepository } from "@finance/infrastructure/supabase-external-workers.repository";
import { FinanceReportButton } from "@finance/presentation/FinanceReportButton";
import { payrollReportBody } from "@finance/presentation/finance-reports";
import { PayrollForm } from "@finance/presentation/PayrollForm";
import { PayrollTable } from "@finance/presentation/PayrollTable";
import { PayrollDetail } from "@finance/presentation/PayrollDetail";
import { DeductionRulesSection } from "@finance/presentation/DeductionRulesSection";
import { ExternalWorkersModal } from "@finance/presentation/ExternalWorkersModal";
import { ExternalWorkersTable } from "@finance/presentation/ExternalWorkersTable";
import { ExternalWorkerDetail } from "@finance/presentation/ExternalWorkerDetail";
import type { PayrollFormData } from "@finance/domain/payroll.types";
import type { ExternalWorker } from "@finance/domain/external-worker.types";
import { FinancialGate } from "@accounting/presentation/FinancialGate";

export const Route = createFileRoute("/_authenticated/payroll")({ component: PayrollPage });

type Emp = { id: string; full_name: string };
type Cat = { id: string; label: string; kind: string };

function PayrollPage() {
  const { t } = useI18n(); const { can } = useModuleAccess();
  const { items, create, update, remove, preview } = usePayroll(supabasePayrollRepository);
  const workers = useExternalWorkers(supabaseExternalWorkerRepository);
  const [emps, setEmps] = useState<Emp[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [managing, setManaging] = useState<string | null>(null);
  const [prefill, setPrefill] = useState<PayrollFormData | undefined>();
  const externals = useMemo(() => workers.items.filter((w) => w.active).map((w) => ({ id: w.id, full_name: w.fullName, workerType: w.workerType, dailyRate: w.dailyRate, hourlyRate: w.hourlyRate, specialty: w.specialty, department: w.department })), [workers.items]);

  useEffect(() => { void supabase.from("profiles").select("id, full_name").then(({ data }) => setEmps((data as Emp[] | null) ?? [])); void supabase.from("categories").select("id,label,kind").eq("kind", "payment_method").then(({ data }) => setCats((data as Cat[] | null) ?? [])); }, []);

  const editRow = useMemo<PayrollFormData | undefined>(() => { const i = items.find((x) => x.id === editing); return i ? { employeeId: i.employeeId, externalWorkerId: i.externalWorkerId, amount: i.amount, period: i.period, paymentMethodId: i.paymentMethodId, date: i.date, notes: i.notes, evidenceUrls: i.evidenceUrls, workerType: i.workerType, grossSalary: i.grossSalary || i.amount } : undefined; }, [editing, items]);
  const payWorker = (w: ExternalWorker) => { const s = w.dailyRate ?? w.hourlyRate ?? 0; setPrefill({ employeeId: "", externalWorkerId: w.id, amount: s, period: "", paymentMethodId: "", date: "", notes: "", evidenceUrls: [], workerType: w.workerType, grossSalary: s }); setEditing("new"); };
  const onWorkerCreated = (w: ExternalWorker) => { setManaging(null); payWorker(w); void workers.refresh(); };

  async function submit(d: PayrollFormData) {
    const r = editing && editing !== "new" ? await update(editing, d) : await create(d);
    if (r.ok) setEditing(null); else window.alert(r.error);
  }
  if (!can("payroll", "view")) return <Navigate to="/dashboard" />;
  const viewItem = items.find((i) => i.id === viewing);
  const viewWorker = workers.items.find((w) => w.id === viewing);
  const onEdit = can("payroll", "edit") ? setEditing : undefined;
  const onDelete = can("payroll", "delete") ? (id: string) => { if (window.confirm(`${t("delete")}?`)) void remove(id); } : undefined;
  return (<FinancialGate section="Nómina">
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("payroll")}</h1>
        <div className="flex items-center gap-2">
          {can("payroll", "salary") && <FinanceReportButton title={t("payroll")} makeBody={(f, to) => payrollReportBody(items, f, to)} />}
          {can("payroll", "create") && <button type="button" onClick={() => setManaging("new")} className="flex items-center gap-2 rounded-lg bg-secondary text-foreground px-3 py-2 text-sm font-body font-bold"><Users className="h-4 w-4" /> {t("externalWorkers")}</button>}
          {can("payroll", "create") && <button type="button" onClick={() => { setPrefill(undefined); setEditing("new"); }} className="flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-body font-bold"><Plus className="h-4 w-4" /> {t("newPayroll")}</button>}
        </div>
      </div>
      {editing !== null && <PayrollForm employees={emps} externals={externals} payCats={cats} preview={preview} excludeId={editing && editing !== "new" ? editing : undefined} initial={editing === "new" ? prefill : editRow} onSubmit={submit} onCancel={() => setEditing(null)} />}
      <PayrollTable rows={items.filter((i) => !i.externalWorkerId)} onView={setViewing} onEdit={onEdit} onDelete={onDelete} />
      <ExternalWorkersTable rows={workers.items} paidOf={(id) => items.filter((i) => i.externalWorkerId === id).reduce((s, i) => s + (i.grossSalary || i.amount), 0)} onView={setViewing} onPay={payWorker} onEdit={(id) => setManaging(id)} onToggle={(w) => void workers.update(w.id, { ...w, active: !w.active })} />
      {can("payroll", "edit") && <DeductionRulesSection />}
      {viewItem && <PayrollDetail item={viewItem} onClose={() => setViewing(null)} />}
      {viewWorker && <ExternalWorkerDetail worker={viewWorker} payments={items.filter((i) => i.externalWorkerId === viewWorker.id)} onClose={() => setViewing(null)} />}
      {managing && <ExternalWorkersModal editId={managing === "new" ? undefined : managing} initial={managing === "new" ? undefined : workers.items.find((w) => w.id === managing)} onClose={() => setManaging(null)} onSaved={() => { setManaging(null); void workers.refresh(); }} onWorkerCreated={onWorkerCreated} />}
    </div></FinancialGate>
  );
}
