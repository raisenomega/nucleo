import { AgentDocsList } from "@documents/presentation/AgentDocsList";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import type { AgentDoc } from "@documents/domain/agent-doc.types";

// Vista "Agentes" de Documentos: lista los PDFs que generaron los agentes (por mesa/tipo). Clic → abre el PDF
// (signed URL del bucket tenant-documents). La siembra la hace el flujo de PDF del Agent Center (Fase 1).
export function AgentsPanel() {
  const open = async (d: AgentDoc) => {
    const url = await supabaseAgentDocRepository.signedUrl(d.filePath);
    if (url) window.open(url, "_blank", "noopener");
  };
  return (
    <div className="flex min-h-[50vh] flex-col overflow-hidden rounded-xl border border-border bg-card">
      <AgentDocsList onPick={(d) => void open(d)} />
    </div>
  );
}
