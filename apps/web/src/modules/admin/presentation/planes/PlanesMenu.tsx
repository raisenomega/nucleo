import { useI18n } from "@shared/i18n";
import { PLANES_MENU, type PlanesSectionKey } from "./planes-menu.data";

// Drawer izquierdo de /planes: menú ESENCIAL (3 ítems planos) de cobro e info financiera del tenant.
// Fondo blanco, acento ámbar, títulos en negrita y escala mayor. "Planes y precios" = vista por defecto.
export function PlanesMenu({ open, active, onPick }: {
  open: boolean; active: PlanesSectionKey; onPick: (k: PlanesSectionKey) => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const cls = (on: boolean) => `block w-full truncate px-4 py-2.5 text-left text-base font-bold ${on ? "text-amber-600" : "text-neutral-900 hover:bg-neutral-50"}`;
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-white transition-all duration-200 ${open ? "w-64 border-r" : "w-0"}`}>
      {open && (
        <nav className="py-2">
          <button type="button" onClick={() => onPick("planes")} className={cls(active === "planes")}>
            {en ? "Plans & pricing" : "Planes y precios"}
          </button>
          {PLANES_MENU.map((m) => (
            <button key={m.key} type="button" onClick={() => onPick(m.key)} className={cls(active === m.key)}>
              {en ? m.en : m.es}
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
}
