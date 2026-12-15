import { useI18n } from "@shared/i18n";
import { PLANES_COPY } from "./planes.copy";
import type { Cap } from "./caps.data";

// Card de caps de uso de un Agent Pack (pág. 04). Ring ámbar para el recomendado. Bilingüe por locale.
export function CapCard({ cap }: { cap: Cap }) {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  return (
    <div className={`rounded-2xl bg-white p-6 ${cap.recommended ? "ring-2 ring-amber-500" : "ring-1 ring-neutral-200"}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-neutral-900">{cap.name}</h3>
        <p className="text-xl font-bold text-neutral-900"><span className="text-amber-500">+</span>${cap.price}</p>
      </div>
      <p className="mt-5 text-[11px] font-bold tracking-wider text-neutral-400">{c.interactions}</p>
      <p className="text-2xl font-bold text-neutral-900">{cap.interactions} <span className="text-sm font-normal text-neutral-500">{c.perMo}</span></p>
      <p className="mt-4 text-[11px] font-bold tracking-wider text-neutral-400">{c.whatsappMsgs}</p>
      <p className="text-2xl font-bold text-neutral-900">{cap.whatsapp} <span className="text-sm font-normal text-neutral-500">{c.perMo}</span></p>
      <div className="mt-5 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600"><span className="font-bold text-neutral-800">{c.overage}</span> · {locale === "es" ? cap.overageEs : cap.overageEn}</div>
    </div>
  );
}
