import { supabase } from "@shared/lib/supabase";
import type { DocItem, IWebAgentDocsRepository } from "@web-agent/domain/web-agent-knowledge.types";

const TBL = "web_agent_knowledge";
const BUCKET = "tenant-documents";
type Row = { id: string; title: string | null; file_path: string | null; size_bytes: number | null; active: boolean; content: string | null };

export const supabaseWebAgentDocsRepository: IWebAgentDocsRepository = {
  async list(): Promise<DocItem[]> {
    const { data } = await supabase
      .from(TBL)
      .select("id, title, file_path, size_bytes, active, content")
      .eq("kind", "doc")
      .order("created_at", { ascending: false });
    const rows = (data as Row[] | null) ?? [];
    const paths = rows.map((r) => r.file_path).filter((p): p is string => !!p);
    const signed = paths.length
      ? (await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600)).data ?? []
      : [];
    const byPath = new Map(signed.map((s) => [s.path ?? "", s.signedUrl]));
    return rows.map((r) => ({
      id: r.id,
      title: r.title ?? "—",
      filePath: r.file_path,
      signedUrl: r.file_path ? byPath.get(r.file_path) ?? null : null,
      sizeBytes: r.size_bytes ?? 0,
      active: r.active,
      hasText: !!(r.content && r.content.trim()),
    }));
  },
  async create(tenantId: string, file: File): Promise<void> {
    const ext = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "pdf";
    const path = `${tenantId}/agent-kb/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
    if (up.error) throw new Error(up.error.message);
    const ins = await supabase
      .from(TBL)
      .insert({ kind: "doc", title: file.name, file_path: path, mime: file.type, size_bytes: file.size })
      .select("id")
      .single();
    if (ins.error) throw new Error(ins.error.message);
    // Extracción de texto (KB.5): no bloquea el alta si falla; el doc queda igualmente listado.
    await supabase.functions.invoke("web-agent-kb-extract", { body: { id: (ins.data as { id: string }).id } }).catch(() => undefined);
  },
  async setActive(id: string, active: boolean): Promise<void> {
    const { error } = await supabase.from(TBL).update({ active }).eq("id", id);
    if (error) throw new Error(error.message);
  },
  async remove(id: string, filePath: string | null): Promise<void> {
    if (filePath) await supabase.storage.from(BUCKET).remove([filePath]);
    const { error } = await supabase.from(TBL).delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
