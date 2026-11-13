import { X, Check, Loader2 } from "lucide-react";

// Chip del documento adjunto: spinner mientras el navegador lo lee, ✓ verde cuando está listo para enviar.
export function AgentAttachChip({ name, loading, error, onClear }: {
  name: string | null; loading: boolean; error: string; onClear: () => void;
}) {
  if (error) return <div className="mb-2 flex items-center gap-1.5 text-xs text-destructive">{error}</div>;
  if (loading) return (
    <div className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Cargando documento…
    </div>
  );
  if (!name) return null;
  return (
    <div className="mb-2 flex items-center gap-1.5 text-xs">
      <Check className="h-3.5 w-3.5 text-accent" />
      <span className="truncate rounded border border-accent px-2 py-0.5 text-foreground">{name}</span>
      <span className="text-muted-foreground">listo para enviar</span>
      <button type="button" onClick={onClear} title="Quitar"><X className="h-3 w-3 text-muted-foreground" /></button>
    </div>
  );
}
