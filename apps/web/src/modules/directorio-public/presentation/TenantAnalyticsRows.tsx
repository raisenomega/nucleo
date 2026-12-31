import type { TenantRequest } from "@shared/directorio/professional.types";
import { DIR_ANALYTICS_COPY } from "@directorio-public/data/directorio-analytics.copy";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R35 · Detalle de "Solicitudes"/"Oportunidades": cada fila con servicio, fecha, nº de propuestas y chip adjudicada.
const fmtDate = (iso: string, lang: DirLang) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "short", year: "numeric" });
};

export function TenantAnalyticsRows({ rows, lang }: { rows: TenantRequest[]; lang: DirLang }) {
  const c = DIR_ANALYTICS_COPY[lang];
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{c.noRecords}</p>;
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 p-3">
          <div className="min-w-0">
            <p className="truncate font-bold text-foreground">{r.serviceType}</p>
            <p className="text-xs text-muted-foreground">{fmtDate(r.createdAt, lang)} · {r.proposalsCount} {c.proposalsWord}</p>
          </div>
          {r.status === "awarded" && <span className="shrink-0 rounded-full bg-green-600/15 px-2 py-0.5 text-[10px] font-bold text-green-600">{c.awardedChip}</span>}
        </li>
      ))}
    </ul>
  );
}
