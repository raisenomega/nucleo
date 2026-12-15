import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SectionHeader } from "./SectionHeader";
import { AgentPackRow } from "./AgentPackRow";
import { AGENT_PACKS } from "./packs.data";
import { PLANES_COPY } from "./planes.copy";

// Sección 2 — Agent Packs (pág. 02). Tres packs + barra del add-on Equipo Forense. Bilingüe.
export function AgentPacksSection() {
  const { t, locale } = useI18n();
  const c = PLANES_COPY[locale];
  return (
    <section>
      <SectionHeader tag={c.packsTag} />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">{c.packsEyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{c.packsTitle}<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">{c.packsDesc}</p>
      <div className="mt-8 space-y-4">{AGENT_PACKS.map((p) => <AgentPackRow key={p.name} pack={p} />)}</div>
      <div className="mt-12 flex flex-wrap items-center gap-4 rounded-2xl bg-neutral-900 px-6 py-5 text-white">
        <ShieldCheck className="h-6 w-6 shrink-0 text-amber-500" />
        <p className="flex-1 text-sm font-bold md:text-base"><span className="text-amber-500">{t("forenseTag")}</span> · {t("forenseHeadline")}</p>
        <Link to="/forense" className="inline-flex shrink-0 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-neutral-900">{t("forenseBarCta")}</Link>
      </div>
    </section>
  );
}
