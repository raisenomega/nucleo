import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PLANES_GROUPS, PLANES_MENU, type PlanesGroup, type PlanesSectionKey } from "./planes-menu.data";

// Drawer izquierdo de /planes: menú de cuenta y facturación del responsable. Fondo blanco, acento ámbar.
// Los 4 grupos van en ACORDEÓN (uno abierto a la vez, TODOS cerrados por defecto) como el sidebar
// principal (Ventas y CRM): clic en el título lo despliega y muestra sus páginas. Títulos en negrita
// y a mayor escala. "Planes y precios" arriba (vista por defecto del pricing).
export function PlanesMenu({ open, active, onPick }: {
  open: boolean; active: PlanesSectionKey; onPick: (k: PlanesSectionKey) => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [openGroup, setOpenGroup] = useState<PlanesGroup | null>(null);
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-white transition-all duration-200 ${open ? "w-64 border-r" : "w-0"}`}>
      {open && (
        <nav className="py-2">
          <button type="button" onClick={() => onPick("planes")}
            className={`block w-full px-4 py-2.5 text-left text-base font-bold ${active === "planes" ? "text-amber-600" : "text-neutral-900 hover:bg-neutral-50"}`}>
            {en ? "Plans & pricing" : "Planes y precios"}
          </button>
          {PLANES_GROUPS.map((grp) => {
            const isOpen = openGroup === grp.key;
            const items = PLANES_MENU.filter((m) => m.group === grp.key);
            return (
              <div key={grp.key}>
                <button type="button" onClick={() => setOpenGroup(isOpen ? null : grp.key)}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-base font-bold text-neutral-900 hover:bg-neutral-50">
                  {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-neutral-500" /> : <ChevronRight className="h-4 w-4 shrink-0 text-neutral-500" />}
                  <span className="flex-1">{en ? grp.en : grp.es}</span>
                </button>
                {isOpen && <div className="pb-1">{items.map((m) => (
                  <button key={m.key} type="button" onClick={() => onPick(m.key)}
                    className={`block w-full truncate px-4 py-1.5 pl-10 text-left text-sm hover:bg-neutral-50 ${active === m.key ? "font-bold text-amber-600" : "text-neutral-700"}`}>
                    {en ? m.en : m.es}
                  </button>
                ))}</div>}
              </div>
            );
          })}
        </nav>
      )}
    </aside>
  );
}
