import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";

type CalItem = { name: string; next_due: string };
type Notice = { calendar: CalItem[]; estimates: { total_estimated: number } };

// FF-3 · Aviso de cumplimiento GRATIS (Decisión A). Se renderiza SIEMPRE, sin gate de add-on.
// Lista las planillas aplicables + fechas (get_compliance_notice) y el estimado del período.
export function ForenseComplianceNotice() {
  const { t, locale } = useI18n();
  const [data, setData] = useState<Notice | null>(null);
  useEffect(() => {
    void (async () => {
      const { data: d } = await supabase.rpc("get_compliance_notice");
      if (d) setData(d as Notice);
    })();
  }, []);
  if (!data || !Array.isArray(data.calendar) || data.calendar.length === 0) return null;
  const next = data.calendar[0];
  if (!next) return null;
  const total = Number(data.estimates?.total_estimated ?? 0);
  const fmtDate = (s: string) => new Date(s + "T00:00:00").toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { day: "numeric", month: "long" });
  const fmtUsd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
        <div>
          <div className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-600">{t("forenseComplianceTag")}</div>
          <div className="text-sm font-bold text-foreground">{t("forenseDue")} {next.name} · {fmtDate(next.next_due)}</div>
          {total > 0 && <div className="mt-0.5 text-xs text-muted-foreground">{t("forenseEstimate")}: ~{fmtUsd(total)}</div>}
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">{t("forenseLegalFirst")}</span>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-sm font-bold text-foreground">{t("forenseFormsTitle")}</div>
        <p className="mb-3 text-xs text-muted-foreground">{t("forenseFormsHint")}</p>
        <ul className="space-y-2">
          {data.calendar.map((f, i) => (
            <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-2.5">
              <span className="text-sm font-bold text-foreground">{f.name}</span>
              <span className="text-xs text-muted-foreground">{fmtDate(f.next_due)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
