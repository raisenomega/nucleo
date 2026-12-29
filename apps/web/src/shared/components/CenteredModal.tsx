import { type ReactNode } from "react";
import { X } from "lucide-react";

// Modal centrado reutilizable: se monta encima de CUALQUIER página (overlay fijo), estilo tarjeta de
// Mis Novedades (rounded-2xl, border, bg-card, shadow). SIEMPRE trae [x] para cerrar; clic en el fondo cierra.
export function CenteredModal({ title, icon, onClose, children, closeLabel, widthClass = "max-w-3xl" }: {
  title: string; icon?: ReactNode; onClose: () => void; children: ReactNode; closeLabel: string; widthClass?: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className={`relative flex max-h-[92dvh] w-full ${widthClass} flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl`}>
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2 font-display text-base font-bold text-foreground">{icon}{title}</div>
          <button type="button" onClick={onClose} title={closeLabel} aria-label={closeLabel}
            className="rounded-lg border border-border bg-transparent p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}
