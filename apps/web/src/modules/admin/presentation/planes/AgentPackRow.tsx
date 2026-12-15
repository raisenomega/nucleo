import { useI18n } from "@shared/i18n";
import { BuyButton } from "./BuyButton";
import { PLANES_COPY } from "./planes.copy";
import type { Pack } from "./packs.data";

// Fila de un Agent Pack (pág. 02). Ring ámbar para el recomendado (Professional). Bilingüe por locale.
export function AgentPackRow({ pack }: { pack: Pack }) {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const es = locale === "es";
  return (
    <div className={`grid gap-4 rounded-2xl bg-white p-6 md:grid-cols-[1fr_1.5fr_auto] md:items-center ${pack.recommended ? "ring-2 ring-amber-500" : "ring-1 ring-neutral-200"}`}>
      <div>
        <h3 className="text-xl font-bold text-neutral-900">{pack.name}</h3>
        <p className="mt-1 text-[11px] font-bold leading-tight tracking-wider text-neutral-400">{es ? pack.subtitleEs : pack.subtitleEn}</p>
        <p className="mt-2 text-3xl font-bold text-amber-500">{pack.agents}</p>
        <p className="text-sm text-neutral-500">{c.activeAgents}</p>
      </div>
      <p className="text-sm leading-relaxed text-neutral-700">{es ? pack.includesEs : pack.includesEn}</p>
      <div className="md:w-40 md:text-right">
        <p className="text-3xl font-bold text-neutral-900"><span className="text-amber-500">+</span>${pack.price}</p>
        <p className="text-[11px] font-bold tracking-wider text-neutral-400">{c.perMonthUpper}</p>
        <BuyButton sku={pack.sku} label={c.buyPack} />
      </div>
    </div>
  );
}
