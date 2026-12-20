import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Share2, Copy, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useForenseShares } from "@forense/presentation/forense-share";
import { ForenseShareRow } from "@forense/presentation/ForenseShareRow";
import { fmtMonth, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";

type MonthRow = { month: string; status: string };

// FF-12a.2 · Chip "Compartir": el dueño (is_ceo_or_above) crea enlaces de auditor externo para el paquete de un
// mes o el alcance completo (paquete + Capa 6). La URL con el token se muestra UNA vez al crear; luego solo
// metadata. Expira 30 días, revocable. La página pública /audit-shared/{token} llega en FF-12b.
export function ForenseShare({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const { data, busy, freshUrl, clearFresh, create, revoke } = useForenseShares();
  const [months, setMonths] = useState<MonthOpt[]>([]);
  const [sel, setSel] = useState<string>("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    void supabase.rpc("get_optimizer_months").then(({ data: d }) => {
      const ready = (Array.isArray(d) ? (d as MonthRow[]) : []).filter((m) => m.status === "ready");
      setMonths(ready.map((m) => ({ month: m.month, label: fmtMonth(m.month, locale) })));
    });
  }, [locale]);
  const copy = useMemo(() => async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true); window.setTimeout(() => setCopied(false), 2000);
  }, []);
  if (!active || data.state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forenseShareLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 font-bold text-foreground"><Share2 className="h-4 w-4" /> {t("forenseShareTitle")}</div>
      <p className="text-xs text-muted-foreground">{t("forenseShareHint")}</p>
      {data.canAct && (
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label={t("forenseShareScopeFull")} value={sel} onChange={(e) => setSel(e.target.value)}
            className="rounded-full border border-border bg-card py-1.5 px-3 text-sm font-bold text-foreground">
            <option value="">{t("forenseShareScopeFull")}</option>
            {months.map((m) => (<option key={m.month} value={m.month}>{m.label}</option>))}
          </select>
          <button type="button" onClick={() => void create(sel || null)} disabled={busy}
            className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? t("forenseShareCreating") : t("forenseShareCreate")}</button>
        </div>
      )}
      {freshUrl && (
        <div className="space-y-2 rounded-xl border border-primary bg-primary/5 p-3">
          <p className="text-xs font-bold text-foreground">{t("forenseShareNewMsg")}</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground">{freshUrl}</code>
            <button type="button" onClick={() => void copy(freshUrl)} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? t("forenseShareCopied") : t("forenseShareCopy")}
            </button>
            <button type="button" onClick={clearFresh} className="text-xs font-bold text-muted-foreground">{t("forenseClose")}</button>
          </div>
        </div>
      )}
      {data.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forenseShareEmpty")}</p>
      ) : (
        <div className="space-y-2">
          {data.items.map((l) => (<ForenseShareRow key={l.id} link={l} canAct={data.canAct} busy={busy} onRevoke={() => void revoke(l.id)} />))}
        </div>
      )}
    </div>
  );
}
