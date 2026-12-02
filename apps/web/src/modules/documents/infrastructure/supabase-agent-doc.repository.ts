import { supabase } from "@shared/lib/supabase";
import type { IAgentDocRepository, AgentDoc, AgentDocType } from "@documents/domain/agent-doc.types";

// Repo de documentos de agente: sube el PDF al bucket tenant-documents (ruta ${tenant}/agents/…) e inserta
// la fila en agent_documents (RLS por tenant). tenant_id lo pone el DEFAULT current_tenant() de la tabla.
const BUCKET = "tenant-documents";
interface Row { id: string; title: string; file_name: string; doc_type: string; mesa: string | null; agent_code: string | null; file_path: string; created_at: string; }
const SEL = "id,title,file_name,doc_type,mesa,agent_code,file_path,created_at";
const toDoc = (r: Row): AgentDoc => ({
  id: r.id, title: r.title, fileName: r.file_name, docType: r.doc_type as AgentDocType,
  mesa: r.mesa, agentCode: r.agent_code, filePath: r.file_path, createdAt: r.created_at,
});

export const supabaseAgentDocRepository: IAgentDocRepository = {
  async save(tenantId, blob, m): Promise<boolean> {
    const clean = m.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${tenantId}/agents/${crypto.randomUUID()}-${clean}`;
    const up = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "application/pdf" });
    if (up.error) return false;
    const ins = await supabase.from("agent_documents").insert({
      agent_code: m.agentCode ?? null, mesa: m.mesa ?? null, doc_type: m.docType,
      title: m.title, file_path: path, file_name: m.fileName,
    });
    return !ins.error;
  },
  async list(): Promise<AgentDoc[]> {
    const { data } = await supabase.from("agent_documents").select(SEL).order("created_at", { ascending: false });
    return ((data as Row[] | null) ?? []).map(toDoc);
  },
  async signedUrl(path, expiresIn = 3600): Promise<string | null> {
    const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, expiresIn);
    return data?.signedUrl ?? null;
  },
};
