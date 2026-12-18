import { useI18n } from "@shared/i18n";
import { PLANES_COPY } from "./planes.copy";
import type { EmailPack } from "./addons.data";

// Card de un pack de correo corporativo. Ring ámbar para el recomendado. Bilingüe.
// B2·b: sin checkout — no hay provisión de buzones aún; botón deshabilitado "Próximamente"
// (se cobraba sin entregar). Se reactiva cuando se cablee la provisión de correo.
export function EmailPackCard({ pack }: { pack: EmailPack }) {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const name = locale === "es" ? pack.name : pack.nameEn;
  return (
    <div className={`flex flex-col rounded-2xl bg-white p-6 ${pack.recommended ? "ring-2 ring-amber-500" : "ring-1 ring-neutral-200"}`}>
      <h3 className="text-lg font-bold text-neutral-900">{name}</h3>
      <p className="mt-2 text-3xl font-bold text-amber-500">{pack.mailboxes}</p>
      <p className="text-sm text-neutral-500">{c.mailboxes}</p>
      <p className="mt-4 text-3xl font-bold text-neutral-900">${pack.price}<span className="ml-1 text-sm font-normal text-neutral-500">{c.perMonth}</span></p>
      <div className="mt-auto">
        <button type="button" disabled aria-disabled="true"
          className="mt-6 w-full cursor-not-allowed rounded-lg bg-neutral-200 px-4 py-2.5 text-sm font-bold text-neutral-500">
          {c.emailSoon}
        </button>
      </div>
    </div>
  );
}
