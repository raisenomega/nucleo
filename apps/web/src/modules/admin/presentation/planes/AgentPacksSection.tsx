import { useI18n } from "@shared/i18n";
import { SectionHeader } from "./SectionHeader";
import { AgentPackRow } from "./AgentPackRow";
import { AGENT_PACKS } from "./packs.data";
import { PLANES_COPY } from "./planes.copy";

// Sección 2 — Agent Packs (pág. 02). Tres packs. Bilingüe. (El add-on Forense se movió a AddOnsSection.)
export function AgentPacksSection() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  return (
    <section>
      <SectionHeader tag={c.packsTag} />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">{c.packsEyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{c.packsTitle}<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">{c.packsDesc}</p>
      <div className="mt-8 space-y-4">{AGENT_PACKS.map((p) => <AgentPackRow key={p.name} pack={p} />)}</div>
    </section>
  );
}
