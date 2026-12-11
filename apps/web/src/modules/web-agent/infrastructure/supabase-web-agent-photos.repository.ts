import { supabase } from "@shared/lib/supabase";
import type {
  IWebAgentPhotosRepository,
  PhotoItem,
} from "@web-agent/domain/web-agent-knowledge.types";

const TBL = "web_agent_knowledge";
const BUCKET = "tenant-documents";
type Row = { id: string; content: string | null; file_path: string | null; active: boolean };

export const supabaseWebAgentPhotosRepository: IWebAgentPhotosRepository = {
  async list(): Promise<PhotoItem[]> {
    const { data } = await supabase
      .from(TBL)
      .select("id, content, file_path, active")
      .eq("kind", "photo")
      .order("created_at", { ascending: false });
    const rows = (data as Row[] | null) ?? [];
    const paths = rows.map((r) => r.file_path).filter((p): p is string => !!p);
    const signed = paths.length
      ? (await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600)).data ?? []
      : [];
    const byPath = new Map(signed.map((s) => [s.path ?? "", s.signedUrl]));
    return rows.map((r) => ({
      id: r.id,
      instruction: r.content ?? "",
      filePath: r.file_path,
      signedUrl: r.file_path ? byPath.get(r.file_path) ?? null : null,
      active: r.active,
    }));
  },
  async create(tenantId: string, file: File, instruction: string): Promise<void> {
    const ext = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "jpg";
    const path = `${tenantId}/agent-kb/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
    if (up.error) throw new Error(up.error.message);
    const ins = await supabase
      .from(TBL)
      .insert({ kind: "photo", content: instruction, file_path: path, mime: file.type, size_bytes: file.size })
      .select("id")
      .single();
    if (ins.error) throw new Error(ins.error.message);
    // WEBAG-AV-1: screening server-side autoritativo (igual que docs). Fail-safe: ante no-ok limpiamos.
    const scr = await supabase.functions.invoke("web-agent-kb-screen", { body: { id: (ins.data as { id: string }).id } });
    const sres = scr.data as { ok?: boolean; reason?: string } | null;
    if (!sres?.ok) {
      await supabase.storage.from(BUCKET).remove([path]).catch(() => undefined);
      await supabase.from(TBL).delete().eq("id", (ins.data as { id: string }).id);
      throw new Error(sres?.reason ? `Archivo bloqueado: ${sres.reason}` : "No se pudo verificar el archivo. Intenta de nuevo.");
    }
  },
  async updateInstruction(id: string, instruction: string): Promise<void> {
    const { error } = await supabase.from(TBL).update({ content: instruction }).eq("id", id);
    if (error) throw new Error(error.message);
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
