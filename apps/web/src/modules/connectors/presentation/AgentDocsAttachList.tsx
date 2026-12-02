import { useI18n } from "@shared/i18n";
import { AgentDocsList } from "@documents/presentation/AgentDocsList";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { preferLink, attachFromBlob, linkBlockHtml } from "@connectors/application/attach.helpers";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";
import type { AgentDoc } from "@documents/domain/agent-doc.types";

const LINK_TTL = 7 * 24 * 3600; // enlace firmado 7 días si el PDF es grande

// Modo "Agentes" del picker de adjuntos: la misma lista de /documents→Agentes (sub-chips mesa/tipo), pero al
// elegir ADJUNTA (≤10MB binario; más grande, enlace firmado en el cuerpo). Mismo patrón que Backup/Archivos.
export function AgentDocsAttachList({ onPick, onLink }: { onPick: (a: Attach) => void; onLink: (html: string) => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const pick = async (d: AgentDoc) => {
    const url = await supabaseAgentDocRepository.signedUrl(d.filePath, LINK_TTL);
    if (!url) return;
    const blob = await (await fetch(url)).blob();
    if (preferLink(blob.size)) onLink(linkBlockHtml(url, d.fileName, blob.size, es));
    else onPick(await attachFromBlob(blob, d.fileName));
  };
  return <AgentDocsList onPick={(d) => void pick(d)} />;
}
