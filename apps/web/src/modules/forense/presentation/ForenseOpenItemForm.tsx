import { useState } from "react";
import { useI18n } from "@shared/i18n";
import type { NewItem } from "@forense/presentation/forense-reconciliation";

const BLANK: NewItem = { account_code: "", account_name: "", item_description: "", amount: 0, expected: "" };

// FF-11a.2 · Alta de una partida abierta de conciliacion (cuenta + descripcion + monto + fecha estimada).
// Solo se muestra si el usuario puede accionar; el gate real (is_ceo_or_above + add-on) vive en la RPC.
export function ForenseOpenItemForm({ busy, onAdd }: { busy: boolean; onAdd: (n: NewItem) => void }) {
  const { t } = useI18n();
  const [f, setF] = useState<NewItem>(BLANK);
  const set = (k: keyof NewItem, v: string) => setF((s) => ({ ...s, [k]: k === "amount" ? Number(v) : v }));
  const submit = () => {
    if (!f.account_code || !f.item_description) return;
    onAdd(f);
    setF(BLANK);
  };
  const input = "rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground";
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-border p-3">
      <input className={`${input} w-24`} placeholder={t("forenseOiAccount")} value={f.account_code} onChange={(e) => set("account_code", e.target.value)} />
      <input className={`${input} flex-1`} placeholder={t("forenseOiDesc")} value={f.item_description} onChange={(e) => set("item_description", e.target.value)} />
      <input className={`${input} w-28`} type="number" min="0" step="0.01" placeholder={t("forenseOiAmount")} value={f.amount || ""} onChange={(e) => set("amount", e.target.value)} />
      <input className={`${input} w-40`} type="date" value={f.expected} onChange={(e) => set("expected", e.target.value)} />
      <button type="button" disabled={busy || !f.account_code || !f.item_description} onClick={submit} className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseOiAdd")}</button>
    </div>
  );
}
