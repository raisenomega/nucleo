import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingFeatureRow } from "@raisen-marketing/data/feature.types";

// Panel de módulo minimal (ADN olsonkundig): claro, sticky full-screen, se monta sobre el anterior al hacer
// scroll. Número (display_order, sin cero) + sub + título + chip "En construcción" (coming_soon) + flecha. Alterna
// background/card para dar ritmo. Sin video por ahora (el modelo ya soporta media para la rodaja futura).
export function MinimalModulePanel({ row, lang, nextHref }: { row: MarketingFeatureRow; lang: Lang; nextHref: string }) {
  const es = lang === "es";
  const title = es ? row.titleEs : row.titleEn;
  const sub = es ? row.descEs : row.descEn;
  const num = String(row.displayOrder);
  const elevated = row.displayOrder % 2 === 0;
  return (
    <a id={`m${row.displayOrder}`} href={nextHref} className={`group sticky top-0 flex min-h-[100dvh] flex-col justify-center border-t border-border px-6 py-24 sm:px-10 ${elevated ? "bg-card" : "bg-background"}`}>
      <div className="mx-auto w-full max-w-7xl">
        <p className="text-sm uppercase tracking-[0.15em] text-muted-foreground" style={{ fontVariantNumeric: "tabular-nums" }}>{num} · {sub}</p>
        <div className="mt-3 flex items-center gap-5">
          <h3 className="text-4xl font-bold tracking-tight text-foreground md:text-7xl">{title}</h3>
          {row.comingSoon && <span className="rounded-full border border-current px-2 py-0.5 text-xs uppercase tracking-wider text-muted-foreground">{es ? "En construcción" : "Under construction"}</span>}
          <ArrowUpRight className="rm-hover-gold h-8 w-8 shrink-0 text-foreground group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </div>
    </a>
  );
}
