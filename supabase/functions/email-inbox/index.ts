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
const HFIELDS = "BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE MESSAGE-ID REFERENCES IN-REPLY-TO)]";
function parseRows(resp: string): InboxRow[] {
  const starts: number[] = []; const re = /\* \d+ FETCH /g; let m: RegExpExecArray | null;
  while ((m = re.exec(resp))) starts.push(m.index);
  return starts.map((p, i) => {
    const chunk = resp.slice(p, starts[i + 1] ?? resp.length);
    return { uid: chunk.match(/UID (\d+)/)?.[1] ?? "", seen: /FLAGS \([^)]*\\Seen/i.test(chunk), flagged: /FLAGS \([^)]*\\Flagged/i.test(chunk), from: header(chunk, "From"), subject: header(chunk, "Subject"), date: header(chunk, "Date"), messageId: header(chunk, "Message-ID"), references: header(chunk, "References"), inReplyTo: header(chunk, "In-Reply-To") };
  }).filter((x) => x.uid);
}
async function imapList(host: string, port: number, email: string, pass: string, folder = "INBOX", page = 0): Promise<{ messages: InboxRow[]; total: number }> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass);
    const sel = await cmd(conn, "a2", `SELECT "${qf(folder)}"`);
    const total = Number(sel.match(/\* (\d+) EXISTS/i)?.[1] ?? "0");
    const end = total - page * N;
    if (total <= 0 || end < 1) return { messages: [], total };
    const start = Math.max(1, end - N + 1);
    const resp = await cmd(conn, "a3", `FETCH ${start}:${end} (UID FLAGS ${HFIELDS})`);
    const out = parseRows(resp); out.reverse();
    return { messages: out, total };
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}
async function imapSearch(host: string, port: number, email: string, pass: string, folder: string, query: string, page = 0): Promise<{ messages: InboxRow[]; total: number }> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass); await cmd(conn, "a2", `SELECT "${qf(folder)}"`);
    const q = query.replace(/([\\"])/g, "\\$1");
    let sr = await cmd(conn, "s1", `UID SEARCH CHARSET UTF-8 TEXT "${q}"`);
    if (!/s1 OK/i.test(sr)) sr = await cmd(conn, "s2", `UID SEARCH TEXT "${q}"`); // servidor sin CHARSET
    const uids = (sr.match(/\* SEARCH([^\r\n]*)/i)?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
    if (uids.length === 0) return { messages: [], total: 0 };
    // Ventana por página sobre los UID asc (los más recientes al final). page 0 = los N más recientes.
    const end = uids.length - N * page; const start = Math.max(0, end - N);
    const win = uids.slice(start, Math.max(start, end));
    if (win.length === 0) return { messages: [], total: uids.length };
    const resp = await cmd(conn, "f1", `UID FETCH ${win.join(",")} (UID FLAGS ${HFIELDS})`);
    const out = parseRows(resp); out.reverse();
    return { messages: out, total: uids.length };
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
// ── Parser MIME: cuerpo limpio + adjuntos (R2). Recorre el mensaje crudo (BODY[]) por boundaries. ──
type MPart = { type: string; filename: string; cte: string; charset: string; disp: string; body: string };
const unfold = (h: string) => h.replace(/\r\n[ \t]+/g, " ");
function ctInfo(h: string) {
  const hh = unfold(h);
  return { type: (hh.match(/Content-Type:\s*([^\s;]+)/i)?.[1] ?? "text/plain").toLowerCase(), boundary: hh.match(/boundary="?([^";\r\n]+)"?/i)?.[1] ?? "", charset: (hh.match(/charset="?([^";\r\n]+)"?/i)?.[1] ?? "utf-8").toLowerCase() };
}
function partName(h: string): string {
  const hh = unfold(h); const m = hh.match(/filename\*?=(?:"([^"]+)"|([^;\r\n]+))/i) ?? hh.match(/\bname\*?=(?:"([^"]+)"|([^;\r\n]+))/i);
  return rfc2047((m?.[1] ?? m?.[2] ?? "").trim());
}
function splitParts(body: string, boundary: string): string[] {
  const out: string[] = []; const segs = body.split(`--${boundary}`);
  for (let i = 1; i < segs.length; i++) { const s = segs[i]; if (s.startsWith("--")) break; out.push(s.replace(/^\r\n/, "")); }
  return out;
}
function mimeWalk(raw: string, leaves: MPart[]): void {
  const sep = raw.indexOf("\r\n\r\n"); const headers = sep >= 0 ? raw.slice(0, sep) : raw; const body = sep >= 0 ? raw.slice(sep + 4) : "";
  const ct = ctInfo(headers);
  if (ct.type.startsWith("multipart/") && ct.boundary) { for (const p of splitParts(body, ct.boundary)) mimeWalk(p, leaves); return; }
  const hh = unfold(headers);
  leaves.push({ type: ct.type, filename: partName(headers), cte: (hh.match(/Content-Transfer-Encoding:\s*(\S+)/i)?.[1] ?? "7bit").toLowerCase(), charset: ct.charset, disp: (hh.match(/Content-Disposition:\s*([^;\r\n]+)/i)?.[1] ?? "").toLowerCase(), body });
}
const isAtt = (p: MPart) => p.disp.includes("attachment") || (!!p.filename && !p.type.startsWith("text/"));
function qpBytes(s: string): Uint8Array { const t = s.replace(/=\r\n/g, "").replace(/=([0-9A-Fa-f]{2})/g, (_x, h: string) => String.fromCharCode(parseInt(h, 16))); return Uint8Array.from(t, (c) => c.charCodeAt(0)); }
function toBytes(p: MPart): Uint8Array {
  if (p.cte === "base64") return Uint8Array.from(atob(p.body.replace(/\s+/g, "")), (c) => c.charCodeAt(0));
  if (p.cte === "quoted-printable") return qpBytes(p.body);
  return Uint8Array.from(p.body, (c) => c.charCodeAt(0));
}
function decodeText(p: MPart): string { try { return new TextDecoder(p.charset).decode(toBytes(p)); } catch { return p.body; } }
const stripHtml = (s: string) => s.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const cleanTxt = (s: string) => s.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 8000);
function pickText(leaves: MPart[]): string {
  const texts = leaves.filter((p) => p.type.startsWith("text/") && !isAtt(p));
  const plain = texts.find((p) => p.type === "text/plain"); const pt = plain ? cleanTxt(decodeText(plain)) : ""; if (pt) return pt;
  const html = texts.find((p) => p.type === "text/html"); const ht = html ? cleanTxt(stripHtml(decodeText(html))) : ""; if (ht) return ht;
  const any = texts[0]; return any ? cleanTxt(stripHtml(decodeText(any))) : "";
}
const cleanHtml = (s: string) => s.replace(/\r\n/g, "\n").trim().slice(0, 400000); // HTML crudo (R3): el iframe sandbox aísla; sin strip
function pickHtml(leaves: MPart[]): string { const h = leaves.find((p) => p.type === "text/html" && !isAtt(p)); return h ? cleanHtml(decodeText(h)) : ""; }
function attB64(p: MPart): string { if (p.cte === "base64") return p.body.replace(/\s+/g, ""); const b = toBytes(p); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
function decodeBody(part: string, mime: string): string {
  const cte = (mime.match(/Content-Transfer-Encoding:\s*(\S+)/i)?.[1] ?? "").toLowerCase(); let txt = part;
  try {
    if (cte === "base64") txt = new TextDecoder().decode(Uint8Array.from(atob(part.replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
    else if (cte === "quoted-printable") txt = part.replace(/=\r\n/g, "").replace(/=([0-9A-Fa-f]{2})/g, (_x, h: string) => String.fromCharCode(parseInt(h, 16)));
  } catch { /* deja crudo */ }
  if (/Content-Type:\s*text\/html/i.test(mime) || /<\/?[a-z][\s\S]*>/i.test(txt.slice(0, 400))) txt = stripHtml(txt);
  return cleanTxt(txt);
}
// ── BODYSTRUCTURE: enumerar partes por sección (robusto cuando BODY.PEEK[] no rinde en el servidor). ──
type BSNode = string | { s: string } | null | BSNode[];
type BSPart = { section: string; type: string; enc: string; charset: string; name: string; disp: string; size: number };
const bsStr = (x: BSNode): string => (x && typeof x === "object" && !Array.isArray(x)) ? x.s : (typeof x === "string" ? x : "");
const bsIsList = (x: BSNode): x is BSNode[] => Array.isArray(x);
function parseBS(s: string): BSNode[] {
  let i = 0;
  const parse = (): BSNode[] => {
    const arr: BSNode[] = [];
    while (i < s.length) {
      const c = s[i];
      if (c === " " || c === "\r" || c === "\n") { i++; continue; }
      if (c === "(") { i++; arr.push(parse()); continue; }
      if (c === ")") { i++; return arr; }
      if (c === '"') { let j = i + 1, v = ""; while (j < s.length && s[j] !== '"') { if (s[j] === "\\") { v += s[j + 1]; j += 2; } else { v += s[j]; j++; } } i = j + 1; arr.push({ s: v }); continue; }
      if (c === "{") { const m = s.slice(i).match(/^\{(\d+)\}\r\n/); if (m) { const n = +m[1], st = i + m[0].length; arr.push({ s: s.slice(st, st + n) }); i = st + n; continue; } i++; continue; }
      let j = i; while (j < s.length && !" ()\r\n".includes(s[j])) j++; const a = s.slice(i, j); i = j; arr.push(a === "NIL" ? null : a); continue;
    }
    return arr;
  };
  while (i < s.length && s[i] !== "(") i++;
  if (s[i] === "(") { i++; return parse(); }
  return [];
}
function bsDisp(node: BSNode[]): { disp: string; filename: string } {
  for (const el of node) if (bsIsList(el) && /^(attachment|inline)$/i.test(bsStr(el[0]))) {
    const params = el[1]; let fn = "";
    if (bsIsList(params)) for (let k = 0; k < params.length - 1; k += 2) if (bsStr(params[k]).toLowerCase() === "filename") fn = bsStr(params[k + 1]);
    return { disp: bsStr(el[0]).toLowerCase(), filename: fn };
  }
  return { disp: "", filename: "" };
}
function bsParam(params: BSNode, key: string, def = ""): string { if (bsIsList(params)) for (let k = 0; k < params.length - 1; k += 2) if (bsStr(params[k]).toLowerCase() === key) return bsStr(params[k + 1]); return def; }
function bsWalk(node: BSNode[], prefix: string, out: BSPart[]): void {
  if (bsIsList(node[0])) { let idx = 1; for (const child of node) { if (bsIsList(child)) { bsWalk(child, prefix ? `${prefix}.${idx}` : `${idx}`, out); idx++; } else break; } return; }
  const type = `${bsStr(node[0]).toLowerCase()}/${bsStr(node[1]).toLowerCase()}`; const params = node[2];
  const d = bsDisp(node);
  out.push({ section: prefix || "1", type, enc: (bsStr(node[5]) || "7bit").toLowerCase(), charset: bsParam(params, "charset", "utf-8"), name: rfc2047(d.filename || bsParam(params, "name")), disp: d.disp, size: Number(bsStr(node[6])) || 0 });
}
const isBsAtt = (p: BSPart) => p.disp === "attachment" || (!!p.name && !p.type.startsWith("text/"));
async function bsFetch(conn: Deno.Conn, uid: string, tag: string): Promise<BSPart[]> {
  const resp = await cmd(conn, tag, `UID FETCH ${uid} BODYSTRUCTURE`); const i = resp.search(/BODYSTRUCTURE/i);
  if (i < 0) return []; const out: BSPart[] = []; bsWalk(parseBS(resp.slice(i + 13)), "", out); return out;
}
function decodeSectionRaw(raw: string, p: BSPart): string {
  if (!raw) return "";
  try {
    if (p.enc === "base64") return new TextDecoder(p.charset).decode(Uint8Array.from(atob(raw.replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
    if (p.enc === "quoted-printable") return new TextDecoder(p.charset).decode(qpBytes(raw));
    return new TextDecoder(p.charset).decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
  } catch { return raw; }
}
function decodeSection(raw: string, p: BSPart): string {
  let txt = decodeSectionRaw(raw, p); if (p.type === "text/html") txt = stripHtml(txt); return cleanTxt(txt);
}
function sectionB64(raw: string, enc: string): string {
  if (enc === "base64") return raw.replace(/\s+/g, "");
  const bytes = enc === "quoted-printable" ? qpBytes(raw) : Uint8Array.from(raw, (c) => c.charCodeAt(0));
  let s = ""; for (let k = 0; k < bytes.length; k++) s += String.fromCharCode(bytes[k]); return btoa(s);
}
async function imapBody(host: string, port: number, email: string, pass: string, uid: string, folder = "INBOX") {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass); await cmd(conn, "a2", `SELECT "${qf(folder)}"`);
    const hdr = literal(await cmd(conn, "ah", `UID FETCH ${uid} BODY.PEEK[HEADER.FIELDS (TO CC BCC)]`)); // R5b: destinatarios para precargar borradores
    const raw = literal(await cmd(conn, "a3", `UID FETCH ${uid} BODY.PEEK[]`));
    const leaves: MPart[] = []; if (raw) mimeWalk(raw, leaves);
    let bs: BSPart[] | null = null; const getBS = async () => (bs ??= await bsFetch(conn, uid, "b1")); // una sola lectura de BODYSTRUCTURE
    // Índice canónico de adjuntos = BODYSTRUCTURE (robusto en este servidor); BODY.PEEK[] solo como respaldo
    // si BODYSTRUCTURE no listó ninguno. imapAttachment usa EXACTAMENTE el mismo orden → el idx nunca se cruza.
    let attachments = (await getBS()).filter(isBsAtt).map((p, i) => ({ idx: i, filename: p.name || `adjunto-${i + 1}`, type: p.type, size: p.size }));
    if (attachments.length === 0)
      attachments = leaves.filter(isAtt).map((p, i) => ({ idx: i, filename: p.filename || `adjunto-${i + 1}`, type: p.type, size: p.cte === "base64" ? Math.floor(p.body.replace(/\s+/g, "").length * 3 / 4) : p.body.length }));
    let text = pickText(leaves); let html = pickHtml(leaves);
    if (!text || !html) { // respaldo cuando BODY.PEEK[] no rinde: traer la parte 1 y re-parsearla recursivamente
      const mime = literal(await cmd(conn, "a4", `UID FETCH ${uid} BODY.PEEK[1.MIME]`));
      let part = literal(await cmd(conn, "a5", `UID FETCH ${uid} BODY.PEEK[1]`));
      if (!part) part = literal(await cmd(conn, "a6", `UID FETCH ${uid} BODY.PEEK[TEXT]`));
      if (part) { const sub: MPart[] = []; mimeWalk(`${mime.replace(/\s+$/, "")}\r\n\r\n${part}`, sub); text ||= pickText(sub) || decodeBody(part, mime); html ||= pickHtml(sub); }
    }
    if (!text || !html) { // último recurso: secciones exactas vía BODYSTRUCTURE
      const parts = await getBS();
      const tp = parts.find((p) => p.type === "text/plain" && !isBsAtt(p)); const hp = parts.find((p) => p.type === "text/html" && !isBsAtt(p));
      if (!text && (tp || hp)) text = decodeSection(literal(await cmd(conn, "s2", `UID FETCH ${uid} BODY.PEEK[${(tp || hp)!.section}]`)), (tp || hp)!);
      if (!html && hp) html = cleanHtml(decodeSectionRaw(literal(await cmd(conn, "s3", `UID FETCH ${uid} BODY.PEEK[${hp.section}]`)), hp));
    }
    if (!text) text = "(sin contenido legible)";
    return { text, html, attachments, to: header(hdr, "To"), cc: header(hdr, "Cc"), bcc: header(hdr, "Bcc") };
  } finally { try { await cmd(conn, "aZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}
async function imapAttachment(host: string, port: number, email: string, pass: string, uid: string, folder: string, idx: number) {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass); await cmd(conn, "a2", `SELECT "${qf(folder)}"`);
    // Mismo orden canónico que imapBody: BODYSTRUCTURE primero; BODY.PEEK[] solo si BODYSTRUCTURE no listó adjuntos.
    const p = (await bsFetch(conn, uid, "b1")).filter(isBsAtt)[idx];
    if (p) { const raw = literal(await cmd(conn, "s1", `UID FETCH ${uid} BODY.PEEK[${p.section}]`)); return { filename: p.name || `adjunto-${idx + 1}`, type: p.type, b64: sectionB64(raw, p.enc) }; }
    const leaves: MPart[] = []; mimeWalk(literal(await cmd(conn, "a3", `UID FETCH ${uid} BODY.PEEK[]`)), leaves);
    const direct = leaves.filter(isAtt)[idx]; if (!direct) return null; // respaldo BODY.PEEK[]
    return { filename: direct.filename || `adjunto-${idx + 1}`, type: direct.type, b64: attB64(direct) };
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
function gHtml(payload: { mimeType?: string; body?: { data?: string }; parts?: unknown[] }): string {
  const dec = (s: string) => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))); } catch { return ""; } };
  if (payload.mimeType === "text/html" && payload.body?.data) return dec(payload.body.data);
  for (const p of (payload.parts ?? []) as typeof payload[]) { const h = gHtml(p); if (h) return h; }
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
async function gmailList(access: string, folder = "INBOX", query = "") {
  const lu = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages"); lu.searchParams.set("maxResults", String(N));
  lu.searchParams.set("q", query ? query : (GQ[folder] ?? "in:inbox"));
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
    const { mailbox_id, action, uid, folder, folder_name, parent, page, att_index, query } = await req.json() as { mailbox_id?: string; action?: string; uid?: string; folder?: string; folder_name?: string; parent?: string; page?: number; att_index?: number; query?: string };
    if (!mailbox_id) return json({ error: "faltan datos" });
    const sbUser = createClient(URL_, ANON, { global: { headers: { Authorization: authz } } });
    const { data: can } = await sbUser.rpc("email_mailbox_can_use", { p_mailbox: mailbox_id });
    if (!can) return json({ error: "No autorizado para este buzón" });
    const sb = createClient(URL_, SERVICE);

    const { data: ic } = await sb.rpc("email_mailbox_imap_creds", { p_mailbox: mailbox_id });
    if (ic?.found) {
      if (action === "folders") return json({ folders: await imapFolders(ic.imap_host, ic.imap_port, ic.email, ic.password) });
      if (action === "create_folder" && folder_name) return json(await imapCreate(ic.imap_host, ic.imap_port, ic.email, ic.password, folder_name, parent));
      if (action === "body" && uid) return json(await imapBody(ic.imap_host, ic.imap_port, ic.email, ic.password, uid, folder));
      if (action === "attachment" && uid) return json(await imapAttachment(ic.imap_host, ic.imap_port, ic.email, ic.password, uid, folder ?? "INBOX", att_index ?? 0) ?? { error: "adjunto no encontrado" });
      if (action === "search" && query) { const r = await imapSearch(ic.imap_host, ic.imap_port, ic.email, ic.password, folder ?? "INBOX", query, page); return json({ messages: r.messages, total: r.total }); }
      { const r = await imapList(ic.imap_host, ic.imap_port, ic.email, ic.password, folder, page ?? 0);
        return json({ messages: r.messages, total: r.total }); }
    }
    const { data: tk } = await sb.rpc("email_mailbox_tokens", { p_mailbox: mailbox_id });
    if (tk?.found && tk.refresh) {
      const access = await gAccess(tk.refresh);
      if (action === "folders") return json({ folders: await gmailFolders(access) });
      if (action === "create_folder") return json({ ok: false, error: "Crear carpetas no está disponible en Gmail" });
      if (action === "body" && uid) {
        const d = await (await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${uid}?format=full`, { headers: { Authorization: `Bearer ${access}` } })).json();
        return json({ text: gText(d.payload ?? {}).replace(/\r\n/g, "\n").slice(0, 8000), html: gHtml(d.payload ?? {}).slice(0, 400000), attachments: [], to: gHeader(d.payload ?? {}, "To"), cc: gHeader(d.payload ?? {}, "Cc"), bcc: gHeader(d.payload ?? {}, "Bcc") });
      }
      if (action === "search" && query) { const g = await gmailList(access, folder, query); return json({ messages: g, total: g.length }); }
      { const g = await gmailList(access, folder); return json({ messages: g, total: g.length }); }
    }
    return json({ error: "El buzón no tiene credenciales conectadas" });
  } catch (e) {
    // status 200 a propósito: supabase-js descarta el body en non-2xx y el front perdería el motivo real; acotamos el texto.
    return json({ error: String((e as Error)?.message ?? e).slice(0, 300) });
  }
});
