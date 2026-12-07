import type { ReactNode } from "react";

// Tarjeta titulada de la hoja (bento). Hereda identidad por tokens (bg-card/border). Hint opcional debajo del título.
export function SheetCard({ title, hint, children, className = "" }: { title?: string; hint?: string; children: ReactNode; className?: string }) {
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
