import { useI18n } from "@shared/i18n";

// STRIPE-CURRENCY-1: moneda de cobro del tenant (USD + LATAM). El checkout usa esta moneda; las órdenes
// la heredan. Códigos ISO-4217 (lowercase en la BD, mostrados en mayúscula). CLP/PYG son zero-decimal.
const CURRENCIES = ["usd", "mxn", "brl", "ars", "clp", "cop", "pen", "dop", "gtq", "crc", "uyu", "bob", "pyg", "hnl", "nio", "pab"];

export function StripeCurrencySelect({ value, busy, onChange }: { value: string; busy: boolean; onChange: (cur: string) => void }) {
  const { t } = useI18n();
  return (
    <div className="space-y-1">
      <label htmlFor="stripe-currency" className="block text-sm font-bold text-foreground">{t("stripeCurrencyLabel")}</label>
      <select id="stripe-currency" value={value} disabled={busy} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm disabled:opacity-50">
        {CURRENCIES.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
      </select>
      <p className="text-xs text-muted-foreground">{t("stripeCurrencyHint")}</p>
    </div>
  );
}
