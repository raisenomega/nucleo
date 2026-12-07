import { useI18n } from "@shared/i18n";
import { PLANES_MENU, type PlanesSectionKey } from "./planes-menu.data";

// Contenido de una sección de cuenta/facturación. Esqueleto: título + placeholder "en construcción".
// Cada sección se llena en su propia rebanada (con BD tenant_id+RLS y, al final, Stripe).
export function PlanesSection({ section }: { section: PlanesSectionKey }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const item = PLANES_MENU.find((m) => m.key === section);
  const title = item ? (en ? item.en : item.es) : section;
  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-2xl font-bold text-neutral-900">{title}<span className="text-amber-500">.</span></h2>
      <div className="mt-6 rounded-2xl bg-neutral-50 p-10 text-center ring-1 ring-neutral-200">
        <p className="text-sm font-bold text-neutral-800">{en ? "Coming soon" : "En construcción"}</p>
        <p className="mt-1 text-xs text-neutral-500">{en ? "This section will be enabled shortly." : "Esta sección se habilita en breve."}</p>
      </div>
    </div>
  );
}
