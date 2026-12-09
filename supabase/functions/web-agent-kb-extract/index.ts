// Edge Function: extrae el texto de un documento de la base de conocimiento del Agente Web (KB.5).
//
// Deploy (Jojo): supabase functions deploy web-agent-kb-extract --project-ref ultwflbebsdhkphntjkw
//
// Corre con el JWT del usuario (RLS -> current_tenant()). Descarga el archivo del bucket
// tenant-documents (politica por carpeta=tenant), extrae el texto (PDF via unpdf, TXT directo)
// y lo guarda en web_agent_knowledge.content (RLS wak_write: can_access_module('support','edit')).
// El documento es DATO, nunca instruccion: el consumo (Fase C) lo trata como material a analizar.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { extractText, getDocumentProxy } from "https://esm.sh/unpdf@0.12.1";
import { corsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const BUCKET = "tenant-documents";
const MAX_CHARS = 200_000;

Deno.serve(async (req) => {
  const CORS = await corsHeaders(req, "POST, OPTIONS");
  const json = (b: unknown, s = 200) =>
    new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method !== "POST") return json({ error: "method" }, 405);
    const auth = req.headers.get("Authorization") ?? "";
    if (auth === "") return json({ error: "unauthorized" }, 401);
    const body = (await req.json().catch(() => null)) as { id?: string } | null;
    const id = body?.id ?? "";
    if (!id) return json({ error: "bad_request" }, 400);
    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: auth } } });
    const row = await sb
      .from("web_agent_knowledge")
      .select("file_path, mime")
      .eq("id", id)
      .eq("kind", "doc")
      .maybeSingle();
    const rec = row.data as { file_path?: string; mime?: string } | null;
    if (!rec?.file_path) return json({ error: "not_found" }, 404);
    const dl = await sb.storage.from(BUCKET).download(rec.file_path);
    if (dl.error || !dl.data) return json({ error: "download_failed" }, 502);
    const buf = await dl.data.arrayBuffer();
    let text = "";
    if ((rec.mime ?? "").includes("pdf")) {
      const pdf = await getDocumentProxy(new Uint8Array(buf));
      const r = await extractText(pdf, { mergePages: true });
      text = Array.isArray(r.text) ? r.text.join("\n") : String(r.text ?? "");
    } else {
      text = new TextDecoder().decode(buf);
    }
    text = text.replace(/[ \t]+\n/g, "\n").trim().slice(0, MAX_CHARS);
    const up = await sb.from("web_agent_knowledge").update({ content: text }).eq("id", id);
    if (up.error) return json({ error: "save_failed", detail: up.error.message }, 500);
    return json({ ok: true, chars: text.length });
  } catch (e) {
    return json({ error: "exception", detail: String(e) }, 500);
  }
});
