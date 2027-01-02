import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingFeatureRow } from "@raisen-marketing/data/feature.types";
import { useRevealRepeat } from "@raisen-marketing/hooks/useRevealRepeat";
import { MinimalModuleReveal } from "@raisen-marketing/components/minimal/MinimalModuleReveal";
import { safeHref } from "@shared/lib/safe-href";

// Panel de módulo minimal (ADN olsonkundig): sticky full-screen que se monta sobre el anterior al hacer scroll.
// Dispatcher: con media + reveal_mode (mode1/mode2) delega en MinimalModuleReveal; si no, panel simple
// (número sin cero · sub · título · chip "En construcción" · flecha). Alterna background/card para dar ritmo.
export function MinimalModulePanel({ row, lang, nextHref }: { row: MarketingFeatureRow; lang: Lang; nextHref: string }) {
  const { ref, inView } = useRevealRepeat();
  const es = lang === "es";
  const title = es ? row.titleEs : row.titleEn;
  const sub = es ? row.descEs : row.descEn;
  const elevated = row.displayOrder % 2 === 0;
  const ext = !!row.externalUrl;
  const href = ext ? safeHref(row.externalUrl ?? "") : nextHref;
  if (row.mediaUrl)
    return <MinimalModuleReveal row={row} lang={lang} nextHref={nextHref} mode={row.revealMode === "mode2" ? "mode2" : "mode1"} anchorRef={ref} inView={inView} />;
  return (
    <a id={`m${row.displayOrder}`} href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`group sticky top-0 flex min-h-[100dvh] flex-col justify-center border-t border-border px-6 py-24 sm:px-10 ${elevated ? "bg-card" : "bg-background"}`}>
      <div className="mx-auto w-full max-w-7xl">
        <p className="text-sm uppercase tracking-[0.15em] text-muted-foreground">{sub}</p>
        <div className="mt-3 flex items-center gap-5">
          <h3 className="text-4xl font-bold tracking-tight text-foreground md:text-7xl">{title}</h3>
          {row.comingSoon && <span className="rounded-full border border-current px-2 py-0.5 text-xs uppercase tracking-wider text-muted-foreground">{es ? "En construcción" : "Under construction"}</span>}
          <ArrowUpRight className="rm-hover-gold h-8 w-8 shrink-0 text-foreground group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </div>
    </a>
  );
}
