import { useI18n } from "@shared/i18n";
import { PLANES_GROUPS, PLANES_MENU, type PlanesGroup, type PlanesSectionKey } from "./planes-menu.data";

// Drawer izquierdo de /planes: menú de cuenta y facturación del responsable. Fondo blanco, acento ámbar
// (identidad núcleo). "Planes y precios" arriba (vista por defecto) + grupos del responsable debajo.
export function PlanesMenu({ open, active, onPick }: {
  open: boolean; active: PlanesSectionKey; onPick: (k: PlanesSectionKey) => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const items = (g: PlanesGroup) => PLANES_MENU.filter((m) => m.group === g);
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-white transition-all duration-200 ${open ? "w-64 border-r" : "w-0"}`}>
      {open && (
        <nav className="py-2">
          <button type="button" onClick={() => onPick("planes")}
            className={`block w-full px-4 py-2 text-left text-sm font-bold ${active === "planes" ? "text-amber-600" : "text-neutral-900 hover:bg-neutral-50"}`}>
            {en ? "Plans & pricing" : "Planes y precios"}
          </button>
          {PLANES_GROUPS.map((grp) => (
            <div key={grp.key} className="mt-2">
              <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wide text-neutral-400">{en ? grp.en : grp.es}</p>
              {items(grp.key).map((m) => (
                <button key={m.key} type="button" onClick={() => onPick(m.key)}
                  className={`block w-full truncate px-4 py-1.5 text-left text-sm hover:bg-neutral-50 ${active === m.key ? "font-bold text-amber-600" : "text-neutral-700"}`}>
                  {en ? m.en : m.es}
                </button>
              ))}
            </div>
          ))}
        </nav>
      )}
    </aside>
  );
}
