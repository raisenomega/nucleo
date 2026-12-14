import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";

type CalItem = { name: string; next_due: string };
type Notice = { calendar: CalItem[] };

// FF-13a.1 · Planillas que aplican (FF-3, gratis/informativo). Separado del aviso para que, como en la maqueta,
// esta tarjeta vaya AL FINAL del Resumen (debajo del cockpit). Reusa get_compliance_notice.
export function ForenseFormsCard() {
  const { t, locale } = useI18n();
  const [cal, setCal] = useState<CalItem[]>([]);
  useEffect(() => {
    void supabase.rpc("get_compliance_notice").then(({ data }) => {
      const c = (data as Notice | null)?.calendar;
      if (Array.isArray(c)) setCal(c);
    });
  }, []);
  if (cal.length === 0) return null;
  const fmtDate = (s: string) => new Date(s + "T00:00:00").toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { day: "numeric", month: "long" });
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-sm font-bold text-foreground">{t("forenseFormsTitle")}</div>
      <p className="mb-3 text-xs text-muted-foreground">{t("forenseFormsHint")}</p>
      <ul className="space-y-2">
        {cal.map((f, i) => (
          <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-2.5">
            <span className="text-sm font-bold text-foreground">{f.name}</span>
            <span className="text-xs text-muted-foreground">{fmtDate(f.next_due)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
