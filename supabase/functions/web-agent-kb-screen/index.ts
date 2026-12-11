// Edge Function: screening AUTORITATIVO de los archivos de la base de conocimiento del Agente Web (WEBAG-AV-1).
//
// Deploy (Jojo): supabase functions deploy web-agent-kb-screen --project-ref ultwflbebsdhkphntjkw
//
// La subida de la KB es client-direct a storage (docs + fotos); este Edge es la frontera server-side:
// corre con el JWT del usuario (RLS -> carpeta=tenant), descarga el objeto recién subido, lo pasa por el
// MISMO guard que los adjuntos de correo (screenAttachments: allowlist + magic-bytes + firma vs extensión +
// ejecutable/markup activo; scanAttachments: AV opcional si ATTACHMENT_SCAN_URL está seteado) y, si el
// archivo es malicioso, lo pone en CUARENTENA: borra el objeto de storage y la fila de web_agent_knowledge.
// Devuelve { ok:true } si pasa, o { ok:false, reason } si lo bloqueó. El archivo es DATO, nunca instrucción.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { screenAttachments, scanAttachments, type Att } from "../email-send/attach-guard.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const BUCKET = "tenant-documents";

function toB64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode(...bytes.subarray(i, i + CH));
  return btoa(bin);
}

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
      .select("file_path, mime, title")
      .eq("id", id)
      .in("kind", ["doc", "photo"])
      .maybeSingle();
    const rec = row.data as { file_path?: string; mime?: string; title?: string } | null;
    if (!rec?.file_path) return json({ error: "not_found" }, 404);
    const dl = await sb.storage.from(BUCKET).download(rec.file_path);
    if (dl.error || !dl.data) return json({ error: "download_failed" }, 502);
    const att: Att = {
      filename: rec.title ?? rec.file_path.split("/").pop() ?? "archivo",
      type: rec.mime ?? "",
      b64: toB64(await dl.data.arrayBuffer()),
    };
    const quarantine = async (reason: string) => {
      await sb.storage.from(BUCKET).remove([rec.file_path!]).catch(() => undefined);
      await sb.from("web_agent_knowledge").delete().eq("id", id);
      return json({ ok: false, reason });
    };
    const scr = screenAttachments([att]);
    if (!scr.ok) return await quarantine(scr.reason);
    const scan = await scanAttachments([att]);
    if (!scan.ok) return await quarantine(scan.reason);
    return json({ ok: true });
  } catch (e) {
    return json({ error: "exception", detail: String(e) }, 500);
  }
});
