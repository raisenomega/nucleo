import { useI18n } from "@shared/i18n";
import { SectionHeader } from "./SectionHeader";
import { CapCard } from "./CapCard";
import { CAPS } from "./caps.data";
import { PLANES_COPY } from "./planes.copy";

// Sección 3 — Caps de uso por Agent Pack (pág. 04). Tres cards + dos notas + pie. Bilingüe.
export function CapsSection() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  return (
    <section>
      <SectionHeader tag={c.capsTag} />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">{c.capsEyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{c.capsTitle}<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">{c.capsDesc}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">{CAPS.map((cap) => <CapCard key={cap.name} cap={cap} />)}</div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-neutral-50 p-5">
          <p className="font-bold text-neutral-900">{c.capsNote1T}</p>
          <p className="mt-2 text-sm text-neutral-600">{c.capsNote1B}</p>
        </div>
        <div className="rounded-xl bg-neutral-50 p-5">
          <p className="font-bold text-neutral-900">{c.capsNote2T}</p>
          <p className="mt-2 text-sm text-neutral-600">{c.capsNote2B}</p>
        </div>
      </div>
      <p className="mt-6 max-w-3xl text-xs text-neutral-400">{c.capsFooter}</p>
    </section>
  );
}
