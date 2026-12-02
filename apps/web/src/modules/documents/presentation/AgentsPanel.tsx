import { AgentDocsTable } from "@documents/presentation/AgentDocsTable";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import type { AgentDoc } from "@documents/domain/agent-doc.types";

// Vista "Agentes" de Documentos: tabla estilo Google/Backup (Documento·Descripción·Departamento·Fecha) con
// paginación. Clic en fila → abre el PDF (signed URL del bucket tenant-documents). La siembra la hace Fase 1.
export function AgentsPanel() {
  const open = async (d: AgentDoc) => {
    const url = await supabaseAgentDocRepository.signedUrl(d.filePath);
    if (url) window.open(url, "_blank", "noopener");
  };
  return <AgentDocsTable onOpen={(d) => void open(d)} />;
}
