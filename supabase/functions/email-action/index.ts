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

async function findFolder(conn: Deno.Conn, kind: "trash" | "archive"): Promise<string> {
  const resp = await cmd(conn, "f1", `LIST "" "*"`);
  const flag = kind === "trash" ? "\\Trash" : "\\Archive";
  const lines = resp.split("\r\n").filter((l) => l.startsWith("* LIST"));
  const byFlag = lines.find((l) => l.includes(flag));
  const pick = (l: string) => (l.match(/"([^"]*)"\s*$/)?.[1]) ?? (l.trim().split(" ").pop() ?? "");
  if (byFlag) return pick(byFlag);
  const names = kind === "trash" ? ["Trash", "INBOX.Trash", "Papelera", "Deleted", "Deleted Messages"] : ["Archive", "INBOX.Archive", "Archivo", "All Mail", "Archived"];
  for (const l of lines) for (const n of names) if (l.includes(`"${n}"`)) return n;
  // No existe: derivar el prefijo/separador de una carpeta hija (p.ej. "INBOX.Sent" → "INBOX.") y construir el nombre.
  const sample = lines.map(pick).find((n) => /^INBOX[./]/.test(n));
  const prefix = sample ? `INBOX${sample.charAt(5)}` : "";
  return `${prefix}${kind === "trash" ? "Trash" : "Archive"}`;
}

async function imapAction(host: string, port: number, email: string, pass: string, uid: string, action: string, folder = "INBOX"): Promise<{ ok: boolean; error?: string }> {
  const conn = await Deno.connectTls({ hostname: host, port: port || 993 });
  try {
    await conn.read(new Uint8Array(8192));
    const lr = await cmd(conn, "a1", `LOGIN "${esc(email)}" "${esc(pass)}"`);
    if (!/a1 OK/i.test(lr)) return { ok: false, error: "login_fallido" };
    await cmd(conn, "a2", `SELECT "${esc(folder)}"`);
    const flags: Record<string, string> = { read: "+FLAGS (\\Seen)", unread: "-FLAGS (\\Seen)", star: "+FLAGS (\\Flagged)", unstar: "-FLAGS (\\Flagged)" };
    if (flags[action]) {
      const r = await cmd(conn, "s1", `UID STORE ${uid} ${flags[action]}`);
      return /s1 OK/i.test(r) ? { ok: true } : { ok: false, error: "store_failed" };
    }
    if (action === "delete" || action === "archive") {
      const folder = await findFolder(conn, action === "delete" ? "trash" : "archive");
      let ok = /m1 OK/i.test(await cmd(conn, "m1", `UID MOVE ${uid} "${esc(folder)}"`));
      if (!ok && action === "delete") {
        await cmd(conn, "m2", `UID STORE ${uid} +FLAGS (\\Deleted)`);
        ok = /m3 OK/i.test(await cmd(conn, "m3", `EXPUNGE`));
      } else if (!ok) {
        await cmd(conn, "c1", `CREATE "${esc(folder)}"`);
        ok = /m4 OK/i.test(await cmd(conn, "m4", `UID MOVE ${uid} "${esc(folder)}"`));
      }
      return ok ? { ok: true } : { ok: false, error: `move_failed(${folder})` };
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
async function gmailAction(access: string, id: string, action: string): Promise<boolean> {
  const base = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}`;
  const h = { Authorization: `Bearer ${access}`, "Content-Type": "application/json" };
  if (action === "delete") return (await fetch(`${base}/trash`, { method: "POST", headers: h })).ok;
  const mod: Record<string, unknown> = { read: { removeLabelIds: ["UNREAD"] }, unread: { addLabelIds: ["UNREAD"] }, star: { addLabelIds: ["STARRED"] }, unstar: { removeLabelIds: ["STARRED"] }, archive: { removeLabelIds: ["INBOX"] } }[action] ?? {};
  return (await fetch(`${base}/modify`, { method: "POST", headers: h, body: JSON.stringify(mod) })).ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const { mailbox_id, uid, action, folder } = await req.json() as { mailbox_id?: string; uid?: string; action?: string; folder?: string };
    if (!mailbox_id || !uid || !action) return json({ ok: false, error: "faltan datos" });
    const sbUser = createClient(URL_, ANON, { global: { headers: { Authorization: authz } } });
    const { data: can } = await sbUser.rpc("email_mailbox_can_use", { p_mailbox: mailbox_id });
    if (!can) return json({ ok: false, error: "No autorizado para este buzón" });
    const sb = createClient(URL_, SERVICE);
    const { data: ic } = await sb.rpc("email_mailbox_imap_creds", { p_mailbox: mailbox_id });
    if (ic?.found) return json(await imapAction(ic.imap_host, ic.imap_port, ic.email, ic.password, uid, action, folder));
    const { data: tk } = await sb.rpc("email_mailbox_tokens", { p_mailbox: mailbox_id });
    if (tk?.found && tk.refresh) { const ok = await gmailAction(await gAccess(tk.refresh), uid, action); return json({ ok }); }
    return json({ ok: false, error: "El buzón no tiene credenciales conectadas" });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message ?? e) });
  }
});
