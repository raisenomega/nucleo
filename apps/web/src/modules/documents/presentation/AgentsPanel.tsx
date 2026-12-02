import { Bot } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Página "Agentes" de Documentos: aquí aterrizarán automáticamente los PDFs que generen los agentes
// (por tipo y rol/mesa). Por ahora es el contenedor honesto; la siembra de documentos llega en otra fase.
export function AgentsPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card p-10 text-center">
      <Bot className="h-10 w-10 text-primary" />
      <p className="font-display text-lg font-bold text-foreground">{es ? "Documentos de agentes" : "Agent documents"}</p>
      <p className="max-w-md text-sm text-muted-foreground">{es
        ? "Aquí aparecerán automáticamente los documentos (PDF) que generen los agentes, organizados por tipo y rol/mesa. Lo activamos en una próxima fase."
        : "Agent-generated documents (PDFs) will appear here automatically, organized by type and role/desk. Coming in a next phase."}</p>
    </div>
  );
}
