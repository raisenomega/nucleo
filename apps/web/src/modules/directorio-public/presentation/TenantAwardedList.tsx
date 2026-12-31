import { useEffect, useState } from "react";
import { listMyDeals } from "@shared/directorio/directorio.room.repository";
import type { DealSummary } from "@shared/directorio/deal.types";
import { DIR_ANALYTICS_COPY } from "@directorio-public/data/directorio-analytics.copy";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R35 · Detalle de "Adjudicadas": cada deal con el nombre del profesional adjudicado, servicio, monto y fecha.
const fmtDate = (iso: string, lang: DirLang) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "short", year: "numeric" });
};

export function TenantAwardedList({ lang }: { lang: DirLang }) {
  const c = DIR_ANALYTICS_COPY[lang];
  const [rows, setRows] = useState<DealSummary[] | null>(null);
  useEffect(() => { void listMyDeals().then(setRows).catch(() => setRows([])); }, []);
  if (rows === null) return <p className="text-sm text-muted-foreground">{c.loadingDetail}</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{c.noRecords}</p>;
  return (
    <ul className="space-y-2">
      {rows.map((d) => (
        <li key={d.id} className="rounded-lg bg-secondary/50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-bold text-foreground">{c.awardedTo}: {d.professionalName}</span>
            {d.agreedPrice != null && <span className="shrink-0 text-sm font-bold text-green-600">${d.agreedPrice}</span>}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{d.serviceType}{d.awardedAt ? ` · ${fmtDate(d.awardedAt, lang)}` : ""}</p>
        </li>
      ))}
    </ul>
  );
}
