import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PLANES_COPY } from "./planes.copy";
import { FORENSE_ADDON } from "./addons.data";

// Add-on Equipo Forense como tarjeta (estilo Agent Pack), independiente. CTA a su propia página /forense
// (donde vive la activación del modelo IGUALA). Bilingüe. Visual alineado a AgentPackRow.
export function ForenseCard() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const es = locale === "es";
  const a = FORENSE_ADDON;
  return (
    <div className="grid gap-4 rounded-2xl bg-white p-6 ring-1 ring-neutral-200 md:grid-cols-[1fr_1.5fr_auto] md:items-center">
      <div>
        <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-amber-500" /><h3 className="text-xl font-bold text-neutral-900">{a.name}</h3></div>
        <p className="mt-1 text-[11px] font-bold leading-tight tracking-wider text-neutral-400">{es ? a.subtitleEs : a.subtitleEn}</p>
      </div>
      <p className="text-sm leading-relaxed text-neutral-700">{es ? a.descEs : a.descEn}</p>
      <div className="md:w-40 md:text-right">
        <p className="text-3xl font-bold text-neutral-900"><span className="text-amber-500">+</span>${a.price}</p>
        <p className="text-[11px] font-bold tracking-wider text-neutral-400">{c.perMonthUpper}</p>
        <Link to="/forense" className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-600">{c.forenseCta}</Link>
      </div>
    </div>
  );
}
