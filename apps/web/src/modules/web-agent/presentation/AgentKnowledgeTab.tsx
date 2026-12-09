import { AgentInstructionsSection } from "@web-agent/presentation/AgentInstructionsSection";
import { AgentPhotosSection } from "@web-agent/presentation/AgentPhotosSection";
import { AgentDocsSection } from "@web-agent/presentation/AgentDocsSection";
import { AgentLinksSection } from "@web-agent/presentation/AgentLinksSection";

// Base de conocimiento del Agente Web agrupada en una sola pestaña: instrucciones, fotos de
// referencia, documentos y links. El tenant lo carga; el agente lo consume (Fase C).
export function AgentKnowledgeTab({ tenantId }: { tenantId: string }) {
  return (
    <div className="max-w-3xl space-y-4">
      <AgentInstructionsSection />
      <AgentPhotosSection tenantId={tenantId} />
      <AgentDocsSection tenantId={tenantId} />
      <AgentLinksSection />
    </div>
  );
}
