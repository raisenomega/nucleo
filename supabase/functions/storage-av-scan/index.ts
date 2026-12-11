// Edge Function: escaneo AV GLOBAL disparado por el trigger av_scan_on_upload en storage.objects (AV-GLOBAL · AV-G1).
//
// Deploy (Jojo): supabase functions deploy storage-av-scan --project-ref ultwflbebsdhkphntjkw
//   (SIN --no-verify-jwt — verify_jwt ON es obligatorio por la LEY del proyecto)
//
// La frontera real: cualquier objeto que entre a CUALQUIER bucket dispara este edge (vía pg_net async).
// Auth: el gateway exige un JWT válido del proyecto (verify_jwt ON); además adentro se exige que el bearer
// sea EXACTAMENTE el service_role key -> solo el trigger (que lo lee del Vault) puede invocarlo, nunca un
// usuario tenant autenticado. El objeto es DATO, nunca instrucción.
//
// Escaneo: SOLO Cloudmersive (scanAttachments) — AV real agnóstico al tipo. NO se usa screenAttachments
// aquí: su allowlist/límite de 10MB son de correo y borrarían videos/SVG/PDFs grandes legítimos.
//
// Fail-safe NO destructivo: "malware detectado" (veredicto definitivo) -> CUARENTENA (borra + log critical).
// "scanner no disponible" (corte transitorio) -> NO borra; log warning para reintento (lo recoge AV-G2).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { scanAttachments, type Att } from "../email-send/attach-guard.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const MAX_SCAN_BYTES = 100 * 1024 * 1024; // 100 MB: arriba se registra y NO se escanea (protege cuota/ancho de banda)
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toB64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode(...bytes.subarray(i, i + CH));
  return btoa(bin);
}

const tenantOf = (name: string): string | null => {
  const seg = name.split("/")[0] ?? "";
  return UUID.test(seg) ? seg : null;
};

// Rol del JWT del bearer. verify_jwt ON ya validó la FIRMA en el gateway; acá solo leemos el claim.
// Exigimos role=service_role (solo el trigger, que lee el service_role del Vault, lo tiene) — robusto
// a rotación/formato de keys: no compara string exacto contra el env inyectado.
function roleOf(bearer: string): string | null {
  const m = bearer.match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const parts = m[1].split(".");
  if (parts.length !== 3) return null;
  try {
    const b = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return (JSON.parse(atob(b + "=".repeat((4 - (b.length % 4)) % 4))) as { role?: string }).role ?? null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  const json = (b: unknown, s = 200) =>
    new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (roleOf(req.headers.get("Authorization") ?? "") !== "service_role") return json({ error: "unauthorized" }, 401);

  const body = (await req.json().catch(() => null)) as { bucket_id?: string; name?: string; size?: string | number } | null;
  const bucket = body?.bucket_id ?? "";
  const name = body?.name ?? "";
  if (!bucket || !name) return json({ error: "bad_request" }, 400);

  const sb = createClient(SUPABASE_URL, SERVICE_ROLE);
  const tenant = tenantOf(name);
  // Atribución: quién subió (owner) — se lee ANTES de cualquier cuarentena, porque remove() borra la fila.
  const own = await sb.schema("storage").from("objects").select("owner_id, owner").eq("bucket_id", bucket).eq("name", name).maybeSingle();
  const uploader = ((own.data?.owner_id ?? own.data?.owner) as string | null) ?? null;
  // Enruta por el RPC log_av_event: inserta el evento y, si es critical, NOTIFICA a los super-admin.
  const logEvent = (severity: string, reason: string) =>
    sb.rpc("log_av_event", { _bucket: bucket, _path: name, _severity: severity, _reason: reason, _tenant: tenant, _uploader: uploader })
      .then(() => undefined, () => undefined);

  const hinted = Number(body?.size ?? 0);
  if (hinted > MAX_SCAN_BYTES) { await logEvent("info", "no escaneado (grande)"); return json({ ok: true, skipped: "oversize" }); }

  const dl = await sb.storage.from(bucket).download(name);
  if (dl.error || !dl.data) return json({ error: "download_failed" }, 502);
  if (dl.data.size > MAX_SCAN_BYTES) { await logEvent("info", "no escaneado (grande)"); return json({ ok: true, skipped: "oversize" }); }

  const att: Att = { filename: name.split("/").pop() ?? "archivo", type: dl.data.type ?? "", b64: toB64(await dl.data.arrayBuffer()) };
  const scan = await scanAttachments([att]);
  if (scan.ok) return json({ ok: true });

  const reason = scan.ok === false ? scan.reason : "desconocido";
  if (reason === "malware detectado") {
    await sb.storage.from(bucket).remove([name]).catch(() => undefined);
    await logEvent("critical", "malware detectado");
    return json({ ok: false, quarantined: true, reason });
  }
  // Transitorio (scanner caído / timeout): NO borrar un archivo que podría ser legítimo.
  await logEvent("warning", `scan diferido (${reason})`);
  return json({ ok: false, deferred: true, reason });
});
