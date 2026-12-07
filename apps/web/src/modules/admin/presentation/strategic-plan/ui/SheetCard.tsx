import type { ReactNode } from "react";

// Tarjeta titulada de la hoja (bento). Hereda identidad por tokens. dark = header oscuro estilo EQ (bg-foreground).
export function SheetCard({ title, hint, children, className = "", dark = false }: { title?: string; hint?: string; children: ReactNode; className?: string; dark?: boolean }) {
  if (dark)
    return (
      <div className={`overflow-hidden rounded-xl border border-border bg-card ${className}`}>
        {title && (
          <div className="bg-foreground px-3 py-2 leading-tight">
            <span className="font-display text-sm font-bold text-background">{title}</span>
            {hint && <span className="ml-2 text-xs text-background opacity-60">{hint}</span>}
          </div>
        )}
        <div className="p-3">{children}</div>
      </div>
    );
  return (
    <div className={`rounded-xl border border-border bg-card p-3 ${className}`}>
      {title && (
        <div className="mb-2 leading-tight">
          <span className="font-display text-sm font-bold text-foreground">{title}</span>
          {hint && <span className="ml-2 text-xs text-muted-foreground">{hint}</span>}
        </div>
      )}
      {children}
    </div>
  );
}
