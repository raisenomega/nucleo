// email-inbox · C2b "bandeja". Autoriza al usuario (email_mailbox_can_use) y lee la bandeja del buzón:
//  - provider imap  → cliente IMAP mínimo sobre TLS (LOGIN/SELECT/FETCH) con la clave de Vault.
//  - provider google → Gmail API con el token OAuth (refresh on the fly).
// action "list" = últimos N (From/Subject/Date/visto). action "body" = texto de un correo (uid). Credenciales nunca salen al cliente.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const N = 15; // ley global de correo: 15 filas por página

// ── RFC 2047 (=?charset?B/Q?...?=) para asuntos/remitentes con acentos ──
function rfc2047(s: string): string {
  return s.replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g, (_m, cs: string, en: string, txt: string) => {
    try {
      let bytes: Uint8Array;
      if (en.toUpperCase() === "B") bytes = Uint8Array.from(atob(txt), (c) => c.charCodeAt(0));
      else { const t = txt.replace(/_/g, " ").replace(/=([0-9A-Fa-f]{2})/g, (_x, h: string) => String.fromCharCode(parseInt(h, 16))); bytes = Uint8Array.from(t, (c) => c.charCodeAt(0)); }
      return new TextDecoder(cs).decode(bytes);
    } catch { return txt; }
  });
}

// ── Cliente IMAP mínimo sobre TLS ──
const encTx = new TextEncoder();
async function readTagged(conn: Deno.Conn, tag: string): Promise<string> {
  const d = new TextDecoder("utf-8", { fatal: false }); let buf = ""; const tmp = new Uint8Array(65536);
  for (let g = 0; g < 20000; g++) {
    for (const line of buf.split("\r\n")) if (line.startsWith(tag + " ")) return buf;
    const n = await conn.read(tmp); if (n === null) return buf;
    buf += d.decode(tmp.subarray(0, n), { stream: true });
  }
  return buf;
}
async function cmd(conn: Deno.Conn, tag: string, line: string): Promise<string> {
  await conn.write(encTx.encode(`${tag} ${line}\r\n`)); return await readTagged(conn, tag);
}
function literal(resp: string): string {
  const m = resp.match(/\{(\d+)\}\r\n/); if (!m) return "";
  const n = Number(m[1]); const start = (m.index ?? 0) + m[0].length; return resp.slice(start, start + n);
}
function header(chunk: string, name: string): string {
  const m = chunk.match(new RegExp(`^${name}:[ \\t]*(.*(?:\\r\\n[ \\t].*)*)`, "im"));
  return m ? rfc2047(m[1].replace(/\r\n[ \t]+/g, " ").trim()) : "";
}

async function imapOpen(host: string, port: number): Promise<Deno.Conn> {
  const conn = await Deno.connectTls({ hostname: host, port });
  const tmp = new Uint8Array(8192); await conn.read(tmp); // saludo
  return conn;
}
async function imapLogin(conn: Deno.Conn, email: string, pass: string): Promise<void> {
  const esc = (s: string) => s.replace(/([\\"])/g, "\\$1");
  const r = await cmd(conn, "a1", `LOGIN "${esc(email)}" "${esc(pass)}"`);
  if (!/a1 OK/i.test(r)) throw new Error("login_fallido");
}
type InboxRow = { uid: string; seen: boolean; flagged: boolean; from: string; subject: string; date: string; messageId: string; references: string; inReplyTo: string; folder?: string; mine?: boolean };
const qf = (f: string) => f.replace(/([\\"])/g, "\\$1");
async function imapList(host: string, port: number, email: string, pass: string, folder = "INBOX", page = 0): Promise<{ messages: InboxRow[]; total: number }> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass);
    const sel = await cmd(conn, "a2", `SELECT "${qf(folder)}"`);
    const total = Number(sel.match(/\* (\d+) EXISTS/i)?.[1] ?? "0");
    const end = total - page * N;
    if (total <= 0 || end < 1) return { messages: [], total };
    const start = Math.max(1, end - N + 1);
    const resp = await cmd(conn, "a3", `FETCH ${start}:${end} (UID FLAGS BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE MESSAGE-ID REFERENCES IN-REPLY-TO)])`);
    const starts: number[] = []; const re = /\* \d+ FETCH /g; let m: RegExpExecArray | null;
    while ((m = re.exec(resp))) starts.push(m.index);
    const out: InboxRow[] = starts.map((p, i) => {
      const chunk = resp.slice(p, starts[i + 1] ?? resp.length);
      return { uid: chunk.match(/UID (\d+)/)?.[1] ?? "", seen: /FLAGS \([^)]*\\Seen/i.test(chunk), flagged: /FLAGS \([^)]*\\Flagged/i.test(chunk), from: header(chunk, "From"), subject: header(chunk, "Subject"), date: header(chunk, "Date"), messageId: header(chunk, "Message-ID"), references: header(chunk, "References"), inReplyTo: header(chunk, "In-Reply-To") };
    }).filter((x) => x.uid);
    out.reverse();
    return { messages: out, total };
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}
// C1d: detecta la carpeta Enviados probando candidatos comunes por SELECT (LIST no es fiable
// en todos los servidores) y devuelve sus cabeceras marcadas mine=true.
const SENT_CANDIDATES = ["INBOX.Sent", "Sent", "Enviados", "INBOX.Enviados", "Sent Items", "INBOX.Sent Items", "[Gmail]/Sent Mail", "[Gmail]/Enviados", "INBOX.Sent Messages"];
async function imapSentFolder(conn: Deno.Conn): Promise<{ name: string; total: number }> {
  // Preferir \Sent por LIST si el servidor lo entrega; si no, probar candidatos por SELECT.
  const resp = await cmd(conn, "s0", `LIST "" "*"`);
  const listed: string[] = [];
  for (const l of resp.split("\r\n").filter((x) => x.startsWith("* LIST"))) {
    const nm = l.match(/"([^"]*)"\s*$/)?.[1] ?? ""; const flags = l.match(/\(([^)]*)\)/)?.[1] ?? "";
    if (nm) listed.push(nm);
    if (/\\Sent/i.test(flags)) listed.unshift(nm); // prioriza el marcado \Sent
  }
  const byName = listed.filter((n) => /(^|[./ ])(sent|enviad)/i.test(n));
  for (const c of [...byName, ...SENT_CANDIDATES]) {
    const sel = await cmd(conn, "s1", `SELECT "${qf(c)}"`);
    if (/\bs1 OK\b/i.test(sel)) return { name: c, total: Number(sel.match(/\* (\d+) EXISTS/i)?.[1] ?? "0") };
  }
  return { name: "", total: 0 };
}
async function imapSent(host: string, port: number, email: string, pass: string): Promise<InboxRow[]> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass);
    const { name, total } = await imapSentFolder(conn);
    if (!name || total <= 0) return [];
    const end = total; const start = Math.max(1, end - N + 1);
    const r = await cmd(conn, "s2", `FETCH ${start}:${end} (UID FLAGS BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE MESSAGE-ID REFERENCES IN-REPLY-TO)])`);
    const starts: number[] = []; const re = /\* \d+ FETCH /g; let m: RegExpExecArray | null;
    while ((m = re.exec(r))) starts.push(m.index);
    return starts.map((p, i) => {
      const chunk = r.slice(p, starts[i + 1] ?? r.length);
      return { uid: chunk.match(/UID (\d+)/)?.[1] ?? "", seen: true, flagged: false, from: header(chunk, "From"), subject: header(chunk, "Subject"), date: header(chunk, "Date"), messageId: header(chunk, "Message-ID"), references: header(chunk, "References"), inReplyTo: header(chunk, "In-Reply-To"), folder: name, mine: true };
    }).filter((x) => x.uid);
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}
type Folder = { name: string; flags: string; total: number; unseen: number };
async function imapFolders(host: string, port: number, email: string, pass: string): Promise<Folder[]> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass);
    const resp = await cmd(conn, "f1", `LIST "" "*"`);
    const out: Folder[] = [];
    for (const l of resp.split("\r\n").filter((x) => x.startsWith("* LIST"))) {
      const name = l.match(/"([^"]*)"\s*$/)?.[1] ?? (l.trim().split(" ").pop() ?? "");
      const flags = l.match(/\(([^)]*)\)/)?.[1] ?? "";
      if (!name || /\\Noselect/i.test(flags)) continue;
      const st = await cmd(conn, "s1", `STATUS "${qf(name)}" (MESSAGES UNSEEN)`);
      out.push({ name, flags, total: Number(st.match(/MESSAGES (\d+)/i)?.[1] ?? "0"), unseen: Number(st.match(/UNSEEN (\d+)/i)?.[1] ?? "0") });
    }
    return out;
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}
async function imapCreate(host: string, port: number, email: string, pass: string, name: string, parent?: string): Promise<{ ok: boolean; error?: string }> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass);
    const lines = (await cmd(conn, "f1", `LIST "" "*"`)).split("\r\n").filter((x) => x.startsWith("* LIST"));
    const sample = lines.map((l) => l.match(/"([^"]*)"\s*$/)?.[1] ?? "").find((n) => /^INBOX[./]/.test(n));
    const sep = sample ? sample.charAt(5) : ".";
    const full = parent ? `${parent}${sep}${name}` : `${sample ? `INBOX${sep}` : ""}${name}`;
    const r = await cmd(conn, "c1", `CREATE "${qf(full)}"`);
    if (!/c1 OK/i.test(r)) return { ok: false, error: r.split("\r\n").find((l) => /\b(NO|BAD)\b/.test(l)) ?? "create_failed" };
    try { await cmd(conn, "c2", `SUBSCRIBE "${qf(full)}"`); } catch { /* noop */ }
    return { ok: true };
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}
function decodeBody(part: string, mime: string): string {
  const cte = (mime.match(/Content-Transfer-Encoding:\s*(\S+)/i)?.[1] ?? "").toLowerCase();
  let txt = part;
  try {
    if (cte === "base64") { const clean = part.replace(/\s+/g, ""); txt = new TextDecoder().decode(Uint8Array.from(atob(clean), (c) => c.charCodeAt(0))); }
    else if (cte === "quoted-printable") txt = part.replace(/=\r\n/g, "").replace(/=([0-9A-Fa-f]{2})/g, (_x, h: string) => String.fromCharCode(parseInt(h, 16)));
  } catch { /* deja crudo */ }
  if (/Content-Type:\s*text\/html/i.test(mime) || /<\/?[a-z][\s\S]*>/i.test(txt.slice(0, 400))) txt = txt.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  return txt.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 8000);
}
async function imapBody(host: string, port: number, email: string, pass: string, uid: string, folder = "INBOX"): Promise<string> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass); await cmd(conn, "a2", `SELECT "${qf(folder)}"`);
    const mime = literal(await cmd(conn, "a3", `UID FETCH ${uid} BODY.PEEK[1.MIME]`));
    let part = literal(await cmd(conn, "a4", `UID FETCH ${uid} BODY.PEEK[1]`));
    if (!part) part = literal(await cmd(conn, "a5", `UID FETCH ${uid} BODY.PEEK[TEXT]`));
    return part ? decodeBody(part, mime) : "";
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}

// ── Gmail ──
async function gAccess(refresh: string): Promise<string> {
  const cid = Deno.env.get("GOOGLE_CLIENT_ID") ?? ""; const csec = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
  const b = new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: cid, client_secret: csec });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: b.toString() });
  const d = await r.json(); if (!d.access_token) throw new Error("google_refresh_fail"); return d.access_token as string;
}
function gHeader(payload: { headers?: { name: string; value: string }[] }, name: string): string {
  return payload.headers?.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? "";
}
function gText(payload: { mimeType?: string; body?: { data?: string }; parts?: unknown[] }): string {
  const dec = (s: string) => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))); } catch { return ""; } };
  if (payload.mimeType === "text/plain" && payload.body?.data) return dec(payload.body.data);
  for (const p of (payload.parts ?? []) as typeof payload[]) { const t = gText(p); if (t) return t; }
  if (payload.body?.data) return dec(payload.body.data).replace(/<[^>]+>/g, " ");
  return "";
}
// Carpetas Gmail = labels de sistema con su conteo (name mapea a folderKind en el front).
async function gmailFolders(access: string): Promise<Folder[]> {
  const ids = ["INBOX", "SENT", "DRAFT", "SPAM", "TRASH"];
  return await Promise.all(ids.map(async (id) => {
    const d = await (await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/labels/${id}`, { headers: { Authorization: `Bearer ${access}` } })).json();
    return { name: id, flags: "", total: Number(d.messagesTotal ?? 0), unseen: Number(d.messagesUnread ?? 0) };
  }));
}
const GQ: Record<string, string> = { INBOX: "in:inbox", SENT: "in:sent", DRAFT: "in:drafts", SPAM: "in:spam", TRASH: "in:trash" };
async function gmailList(access: string, folder = "INBOX") {
  const lu = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages"); lu.searchParams.set("maxResults", String(N)); lu.searchParams.set("q", GQ[folder] ?? "in:inbox");
  const lr = await fetch(lu, { headers: { Authorization: `Bearer ${access}` } }); if (!lr.ok) throw new Error(`gmail_list_${lr.status}`);
  const ids = ((await lr.json()).messages ?? []) as { id: string }[];
  return await Promise.all(ids.map(async (m) => {
    const mu = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date&metadataHeaders=Message-ID`;
    const d = await (await fetch(mu, { headers: { Authorization: `Bearer ${access}` } })).json();
    return { uid: m.id, seen: !(d.labelIds ?? []).includes("UNREAD"), flagged: (d.labelIds ?? []).includes("STARRED"), from: gHeader(d.payload, "From"), subject: gHeader(d.payload, "Subject"), date: gHeader(d.payload, "Date"), messageId: gHeader(d.payload, "Message-ID") };
  }));
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const { mailbox_id, action, uid, folder, folder_name, parent, page } = await req.json() as { mailbox_id?: string; action?: string; uid?: string; folder?: string; folder_name?: string; parent?: string; page?: number };
    if (!mailbox_id) return json({ error: "faltan datos" });
    const sbUser = createClient(URL_, ANON, { global: { headers: { Authorization: authz } } });
    const { data: can } = await sbUser.rpc("email_mailbox_can_use", { p_mailbox: mailbox_id });
    if (!can) return json({ error: "No autorizado para este buzón" });
    const sb = createClient(URL_, SERVICE);

    const { data: ic } = await sb.rpc("email_mailbox_imap_creds", { p_mailbox: mailbox_id });
    if (ic?.found) {
      if (action === "folders") return json({ folders: await imapFolders(ic.imap_host, ic.imap_port, ic.email, ic.password) });
      if (action === "create_folder" && folder_name) return json(await imapCreate(ic.imap_host, ic.imap_port, ic.email, ic.password, folder_name, parent));
      if (action === "body" && uid) return json({ text: await imapBody(ic.imap_host, ic.imap_port, ic.email, ic.password, uid, folder) });
      { const r = await imapList(ic.imap_host, ic.imap_port, ic.email, ic.password, folder, page ?? 0);
        const isInbox = !folder || folder === "INBOX";
        const sent = isInbox ? await imapSent(ic.imap_host, ic.imap_port, ic.email, ic.password).catch(() => [] as InboxRow[]) : [] as InboxRow[];
        return json({ messages: r.messages, total: r.total, sent }); }
    }
    const { data: tk } = await sb.rpc("email_mailbox_tokens", { p_mailbox: mailbox_id });
    if (tk?.found && tk.refresh) {
      const access = await gAccess(tk.refresh);
      if (action === "folders") return json({ folders: await gmailFolders(access) });
      if (action === "create_folder") return json({ ok: false, error: "Crear carpetas no está disponible en Gmail" });
      if (action === "body" && uid) {
        const d = await (await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${uid}?format=full`, { headers: { Authorization: `Bearer ${access}` } })).json();
        return json({ text: gText(d.payload ?? {}).replace(/\r\n/g, "\n").slice(0, 8000) });
      }
      { const g = await gmailList(access, folder); return json({ messages: g, total: g.length }); }
    }
    return json({ error: "El buzón no tiene credenciales conectadas" });
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) });
  }
});
