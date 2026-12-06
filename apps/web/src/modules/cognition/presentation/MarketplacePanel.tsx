import { useI18n } from "@shared/i18n";

// Drawer derecho del marketplace: mismo comportamiento/estructura plegable que la barra de contexto de
// /agentes, fondo blanco. Contenido (chips/páginas) lo define el dueño después → placeholder por ahora.
export function MarketplacePanel({ open }: { open: boolean }) {
  const { locale } = useI18n();
  const en = locale === "en";
  return (
    <aside className={`no-scrollbar shrink-0 overflow-y-auto border-l bg-white transition-all duration-200 ${open ? "w-72" : "w-0"}`}>
      {open && (
        <div className="space-y-4 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-400">{en ? "Panel" : "Panel"}</p>
          <p className="text-neutral-500">{en ? "Content coming soon." : "Contenido próximamente."}</p>
        </div>
      )}
    </aside>
  );
}
