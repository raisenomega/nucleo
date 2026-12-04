// email-action · acciones sobre un correo: leído/no leído, destacar, borrar (→ Papelera), archivar.
//  - imap: IMAP STORE de flags (\Seen \Flagged) o UID MOVE a la carpeta especial (Trash/Archive, autodescubierta).
//  - google: Gmail API (modify labels / trash).
// Autoriza con email_mailbox_can_use; credenciales solo service_role dentro del Edge.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
const enc = new TextEncoder();

async function readTagged(conn: Deno.Conn, tag: string): Promise<string> {
  const d = new TextDecoder("utf-8", { fatal: false }); let buf = ""; const tmp = new Uint8Array(16384);
  for (let g = 0; g < 4000; g++) {
    for (const line of buf.split("\r\n")) if (line.startsWith(tag + " ")) return buf;
    const n = await conn.read(tmp); if (n === null) return buf;
    buf += d.decode(tmp.subarray(0, n), { stream: true });
  }
  return buf;
}
const cmd = async (conn: Deno.Conn, tag: string, line: string) => { await conn.write(enc.encode(`${tag} ${line}\r\n`)); return await readTagged(conn, tag); };
const esc = (s: string) => s.replace(/([\\"])/g, "\\$1");

const TRASH_C = ["INBOX.Trash", "Trash", "Papelera", "INBOX.Papelera", "Deleted", "Deleted Messages", "INBOX.Deleted", "[Gmail]/Trash", "[Gmail]/Papelera"];
const ARCH_C = ["INBOX.Archive", "Archive", "Archivo", "INBOX.Archivo", "[Gmail]/All Mail", "Archived", "INBOX.Archived"];
const pickName = (l: string) => (l.match(/"([^"]*)"\s*$/)?.[1]) ?? (l.trim().split(" ").pop() ?? "");
// Resuelve Papelera/Archivo: primero por flag especial (si LIST responde), luego PROBANDO candidatos
// con SELECT (robusto cuando LIST viene vacío, como en Hostinger). Devuelve "" si no existe ninguna.
async function resolveFolder(conn: Deno.Conn, kind: "trash" | "archive"): Promise<string> {
  const resp = await cmd(conn, "f1", `LIST "" "*"`);
  const lines = resp.split("\r\n").filter((l) => l.startsWith("* LIST"));
  const flag = kind === "trash" ? "\\Trash" : "\\Archive";
  const byFlag = lines.find((l) => l.includes(flag));
  if (byFlag) return pickName(byFlag);
  const rx = kind === "trash" ? /(trash|papelera|deleted)/i : /(archiv)/i;
  const cands = [...lines.map(pickName).filter((n) => rx.test(n)), ...(kind === "trash" ? TRASH_C : ARCH_C)];
  for (const c of cands) { if (/\bp1 OK\b/i.test(await cmd(conn, "p1", `SELECT "${esc(c)}"`))) return c; }
  return "";
}
async function deriveArchive(conn: Deno.Conn): Promise<string> {
  const resp = await cmd(conn, "l2", `LIST "" "*"`);
  const sample = resp.split("\r\n").filter((l) => l.startsWith("* LIST")).map(pickName).find((n) => /^INBOX[./]/.test(n));
  const name = `${sample ? `INBOX${sample.charAt(5)}` : "INBOX."}Archive`;
  await cmd(conn, "c1", `CREATE "${esc(name)}"`); return name;
}

async function imapAction(host: string, port: number, email: string, pass: string, uid: string, action: string, folder = "INBOX", target?: string): Promise<{ ok: boolean; error?: string }> {
  const conn = await Deno.connectTls({ hostname: host, port: port || 993 });
  try {
    await conn.read(new Uint8Array(8192));
    const lr = await cmd(conn, "a1", `LOGIN "${esc(email)}" "${esc(pass)}"`);
    if (!/a1 OK/i.test(lr)) return { ok: false, error: "login_fallido" };
    await cmd(conn, "a2", `SELECT "${esc(folder)}"`);
    // Mover a carpeta arbitraria (R8): UID MOVE, con respaldo COPY+\\Deleted+EXPUNGE si el servidor no soporta MOVE.
    if (action === "move") {
      if (!target) return { ok: false, error: "destino_requerido" };
      if (esc(target) === esc(folder)) return { ok: true }; // mover a la misma carpeta = no-op
      let ok = /mv1 OK/i.test(await cmd(conn, "mv1", `UID MOVE ${uid} "${esc(target)}"`));
      if (!ok && /mv2 OK/i.test(await cmd(conn, "mv2", `UID COPY ${uid} "${esc(target)}"`))) {
        await cmd(conn, "mv3", `UID STORE ${uid} +FLAGS (\\Deleted)`);
        ok = /mv4 OK/i.test(await cmd(conn, "mv4", `EXPUNGE`));
      }
      return ok ? { ok: true } : { ok: false, error: `move_failed(${target})` };
    }
    const flags: Record<string, string> = { read: "+FLAGS (\\Seen)", unread: "-FLAGS (\\Seen)", star: "+FLAGS (\\Flagged)", unstar: "-FLAGS (\\Flagged)" };
    if (flags[action]) {
      const r = await cmd(conn, "s1", `UID STORE ${uid} ${flags[action]}`);
      return /s1 OK/i.test(r) ? { ok: true } : { ok: false, error: "store_failed" };
    }
    // Borrar algo que YA está en Papelera = borrado definitivo (no mover a sí misma).
    if (action === "delete" && /(trash|papelera|deleted|\bbin\b|papierkorb|corbeille)/i.test(folder)) {
      await cmd(conn, "d1", `UID STORE ${uid} +FLAGS (\\Deleted)`);
      return /d2 OK/i.test(await cmd(conn, "d2", `EXPUNGE`)) ? { ok: true } : { ok: false, error: "expunge_failed" };
    }
    if (action === "delete" || action === "archive") {
      const isDel = action === "delete";
      let target = await resolveFolder(conn, isDel ? "trash" : "archive");
      if (!target && !isDel) target = await deriveArchive(conn); // archivar no es destructivo: crear si falta
      if (!target) return { ok: false, error: "papelera_no_encontrada" }; // FAIL-SAFE: nunca expurgar sin destino
      await cmd(conn, "a3", `SELECT "${esc(folder)}"`); // re-seleccionar el origen tras los SELECT de sondeo
      let ok = /m1 OK/i.test(await cmd(conn, "m1", `UID MOVE ${uid} "${esc(target)}"`));
      if (!ok) { // servidor sin UID MOVE: COPY al destino y recién ahí marcar \Deleted + EXPUNGE (sigue siendo MOVER, no borrar)
        if (/m2 OK/i.test(await cmd(conn, "m2", `UID COPY ${uid} "${esc(target)}"`))) {
          await cmd(conn, "m3", `UID STORE ${uid} +FLAGS (\\Deleted)`);
          ok = /m4 OK/i.test(await cmd(conn, "m4", `EXPUNGE`));
        }
      }
      return ok ? { ok: true } : { ok: false, error: `move_failed(${target})` };
    }
    return { ok: false, error: "acción desconocida" };
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}

async function gAccess(refresh: string): Promise<string> {
  const cid = Deno.env.get("GOOGLE_CLIENT_ID") ?? ""; const csec = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
  const b = new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: cid, client_secret: csec });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: b.toString() });
  const d = await r.json(); if (!d.access_token) throw new Error("google_refresh_fail"); return d.access_token as string;
}
async function gmailAction(access: string, id: string, action: string, folder = ""): Promise<boolean> {
  const base = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}`;
  const h = { Authorization: `Bearer ${access}`, "Content-Type": "application/json" };
  if (action === "delete") {
    if (/trash|papelera/i.test(folder)) return (await fetch(base, { method: "DELETE", headers: h })).ok; // ya en Papelera → definitivo
    return (await fetch(`${base}/trash`, { method: "POST", headers: h })).ok;
  }
  const mod: Record<string, unknown> = { read: { removeLabelIds: ["UNREAD"] }, unread: { addLabelIds: ["UNREAD"] }, star: { addLabelIds: ["STARRED"] }, unstar: { removeLabelIds: ["STARRED"] }, archive: { removeLabelIds: ["INBOX"] } }[action] ?? {};
  return (await fetch(`${base}/modify`, { method: "POST", headers: h, body: JSON.stringify(mod) })).ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const { mailbox_id, uid, action, folder, target } = await req.json() as { mailbox_id?: string; uid?: string; action?: string; folder?: string; target?: string };
    if (!mailbox_id || !uid || !action) return json({ ok: false, error: "faltan datos" });
    const sbUser = createClient(URL_, ANON, { global: { headers: { Authorization: authz } } });
    const { data: can } = await sbUser.rpc("email_mailbox_can_use", { p_mailbox: mailbox_id });
    if (!can) return json({ ok: false, error: "No autorizado para este buzón" });
    const sb = createClient(URL_, SERVICE);
    const { data: ic } = await sb.rpc("email_mailbox_imap_creds", { p_mailbox: mailbox_id });
    if (ic?.found) return json(await imapAction(ic.imap_host, ic.imap_port, ic.email, ic.password, uid, action, folder, target));
    const { data: tk } = await sb.rpc("email_mailbox_tokens", { p_mailbox: mailbox_id });
    if (tk?.found && tk.refresh) {
      if (action === "move") return json({ ok: false, error: "gmail_move_sistema_c" }); // mover por etiquetas de Gmail → Sistema C
      const ok = await gmailAction(await gAccess(tk.refresh), uid, action, folder); return json({ ok });
    }
    return json({ ok: false, error: "El buzón no tiene credenciales conectadas" });
  } catch (e) {
    // status 200 a propósito: supabase-js descarta el body en non-2xx y el front perdería el motivo real; acotamos el texto.
    return json({ ok: false, error: String((e as Error)?.message ?? e).slice(0, 300) });
  }
});
