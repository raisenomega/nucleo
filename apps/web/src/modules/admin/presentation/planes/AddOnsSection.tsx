import { useI18n } from "@shared/i18n";
import { SectionHeader } from "./SectionHeader";
import { ForenseCard } from "./ForenseCard";
import { EmailPackCard } from "./EmailPackCard";
import { PLANES_COPY } from "./planes.copy";
import { EMAIL_PACKS, EMAIL_INCLUDES_ES, EMAIL_INCLUDES_EN, EMAIL_EXTRA_ES, EMAIL_EXTRA_EN } from "./addons.data";

// Sección 3 — Add-ons independientes (sobre cualquier plan base): Equipo Forense + Correo corporativo.
// Cada add-on se activa/cancela por separado. Bilingüe. Visual núcleo (blanco + ámbar + ring).
export function AddOnsSection() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const es = locale === "es";
  return (
    <section>
      <SectionHeader tag={c.addonsTag} />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">{c.addonsEyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{c.addonsTitle}<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">{c.addonsDesc}</p>
      <div className="mt-8"><ForenseCard /></div>
      <h3 className="mt-10 text-2xl font-bold md:text-3xl">{c.emailTitle}<span className="text-amber-500">.</span></h3>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500">{c.emailDesc}</p>
      <div className="mt-6 grid gap-5 md:grid-cols-3">{EMAIL_PACKS.map((p) => <EmailPackCard key={p.sku} pack={p} />)}</div>
      <p className="mt-4 text-sm text-neutral-600">{es ? EMAIL_INCLUDES_ES : EMAIL_INCLUDES_EN}</p>
      <p className="mt-2 text-xs text-neutral-400">{es ? EMAIL_EXTRA_ES : EMAIL_EXTRA_EN}</p>
    </section>
  );
}
