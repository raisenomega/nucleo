// email-send · C3 "enviar". Autoriza al usuario (email_mailbox_can_use) y manda por el camino del buzón:
//  - provider imap  → SMTP del propio tenant (denomailer) con la clave guardada en Vault.
//                     Tras enviar, hace IMAP APPEND del mensaje a la carpeta Sent (SMTP no la toca),
//                     para que aparezca en "Enviados" como en cualquier cliente. Resiliente: si el
//                     APPEND falla, el envío NO falla (el correo ya salió).
//  - provider google → gmail.send con el token OAuth (refresh on the fly). Gmail guarda en Sent solo.
// NO expone credenciales al cliente: éstas solo las lee el service_role dentro del Edge, tras autorizar.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { screenAttachments, scanAttachments } from "./attach-guard.ts";

const URL_ = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

type Att = { filename: string; type: string; b64: string };

async function gRefresh(refresh: string): Promise<string> {
  const cid = Deno.env.get("GOOGLE_CLIENT_ID") ?? ""; const csec = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
  const body = new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: cid, client_secret: csec });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
  const d = await r.json(); if (!d.access_token) throw new Error("google_refresh_fail");
  return d.access_token as string;
}
function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s); let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Nombre de adjunto seguro para cabeceras MIME: sin CR/LF/comillas/backslash (anti header-injection) ni control.
const fnClean = (n: string) => (n || "adjunto").replace(/[\r\n"\\]/g, "_").replace(/[\x00-\x1f\x7f]/g, "").slice(0, 200);
// Parámetros name/filename RFC2231: ASCII → entre comillas; con no-ASCII añade filename*=UTF-8'' percent-encoded + fallback ASCII.
function attHeaders(name: string): { name: string; disp: string } {
  const f = fnClean(name);
  if (/^[\x20-\x7e]+$/.test(f)) return { name: `name="${f}"`, disp: `filename="${f}"` };
  const ascii = f.replace(/[^\x20-\x7e]/g, "_");
  return { name: `name="${ascii}"`, disp: `filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(f)}` };
}
// MIME crudo del mensaje, compartido por Gmail (b64url) y el APPEND IMAP del Sent.
function buildMime(from: string, to: string, cc: string | undefined, bcc: string | undefined, subject: string | undefined, html: string | undefined, body: string | undefined, atts: Att[], inReplyTo?: string, references?: string): string {
  const ctype = `text/${html ? "html" : "plain"}; charset="UTF-8"`;
  const domain = (from.split("@")[1] ?? "localhost").replace(/[>\s].*$/, "");
  const hdr = [`From: ${from}`, `To: ${to}`, `Subject: ${subject ?? ""}`, `Date: ${new Date().toUTCString()}`, `Message-ID: <${crypto.randomUUID()}@${domain}>`, "MIME-Version: 1.0"];
  if (cc) hdr.push(`Cc: ${cc}`); if (bcc) hdr.push(`Bcc: ${bcc}`);
  if (inReplyTo) { hdr.push(`In-Reply-To: ${inReplyTo}`, `References: ${references ? `${references} ${inReplyTo}` : inReplyTo}`); }
  if (atts.length === 0) { hdr.push(`Content-Type: ${ctype}`); return hdr.join("\r\n") + "\r\n\r\n" + (html || body || ""); }
  const bd = "bnd_" + Math.random().toString(36).slice(2);
  hdr.push(`Content-Type: multipart/mixed; boundary="${bd}"`);
  let mime = hdr.join("\r\n") + `\r\n\r\n--${bd}\r\nContent-Type: ${ctype}\r\n\r\n${html || body || ""}\r\n`;
  for (const a of atts) { const h = attHeaders(a.filename); mime += `--${bd}\r\nContent-Type: ${a.type || "application/octet-stream"}; ${h.name}\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; ${h.disp}\r\n\r\n${a.b64}\r\n`; }
  return mime + `--${bd}--`;
}

// ── Cliente IMAP mínimo sobre TLS (solo lo que el APPEND necesita) ──
const encTx = new TextEncoder();
const qf = (f: string) => f.replace(/([\\"])/g, "\\$1");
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
function findFolder(listResp: string, kind: "sent" | "drafts"): string {
  const lines = listResp.split("\r\n").filter((l) => l.startsWith("* LIST"));
  const name = (l: string) => l.match(/"([^"]*)"\s*$/)?.[1] ?? l.match(/(\S+)\s*$/)?.[1] ?? "";
  const flag = kind === "sent" ? /\\Sent/i : /\\Drafts/i; const rx = kind === "sent" ? /sent/i : /draft|borrador/i;
  const flagged = lines.find((l) => flag.test(l));
  return flagged ? name(flagged) : (lines.map(name).find((n) => rx.test(n)) ?? (kind === "sent" ? "Sent" : "Drafts"));
}
// APPEND del MIME a la carpeta especial (Sent/Drafts) con sus flags. Devuelve true si el server respondió OK.
async function appendMime(host: string, port: number, email: string, pass: string, kind: "sent" | "drafts", flags: string, mime: string): Promise<boolean> {
  const conn = await imapOpen(host, port);
  try {
    await imapLogin(conn, email, pass);
    const folder = findFolder(await cmd(conn, "l1", `LIST "" "*"`), kind);
    const bytes = encTx.encode(mime);
    await conn.write(encTx.encode(`ap1 APPEND "${qf(folder)}" (${flags}) {${bytes.length}}\r\n`));
    const d = new TextDecoder("utf-8", { fatal: false }); const tmp = new Uint8Array(8192); let cont = "";
    for (let i = 0; i < 1000 && !/^\+/m.test(cont); i++) { const n = await conn.read(tmp); if (n === null) break; cont += d.decode(tmp.subarray(0, n), { stream: true }); }
    if (!/^\+/m.test(cont)) return false;
    await conn.write(bytes); await conn.write(encTx.encode("\r\n"));
    return /ap1 OK/i.test(await readTagged(conn, "ap1"));
  } finally { try { await cmd(conn, "apZ", "LOGOUT"); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const { mailbox_id, to, cc, bcc, subject, body, html, attachments, in_reply_to, references, draft } = await req.json() as { mailbox_id?: string; to?: string; cc?: string; bcc?: string; subject?: string; body?: string; html?: string; attachments?: Att[]; in_reply_to?: string; references?: string; draft?: boolean };
    if (!mailbox_id || (!draft && (!to || !(subject || body)))) return json({ error: "faltan datos" });
    const sbUser = createClient(URL_, ANON, { global: { headers: { Authorization: authz } } });
    const { data: can } = await sbUser.rpc("email_mailbox_can_use", { p_mailbox: mailbox_id });
    if (!can) return json({ error: "No autorizado para este buzón" });
    const sb = createClient(URL_, SERVICE);
    const atts = attachments ?? [];
    // F2 · Tope de tamaño (como Gmail, 25 MB): error claro y temprano en vez de que el Edge se cuelgue/exceda su límite.
    const attBytes = atts.reduce((n, a) => n + Math.floor((a.b64?.replace(/\s+/g, "").length ?? 0) * 3 / 4), 0);
    if (attBytes > 25 * 1024 * 1024) return json({ error: "Los adjuntos superan 25 MB. Reducí el tamaño o enviá menos archivos." });

    // B3 · Frontera real: re-valida cada adjunto (magic-bytes/allowlist/tamaño) + AV opcional. Bloquea el envío
    // si algo falla y registra el intento en Guardian (best-effort). El cliente puede saltarse B1; esto no.
    const screen = screenAttachments(atts);
    const scan = screen.ok ? await scanAttachments(atts) : screen;
    if (!scan.ok) {
      try {
        const { data: ud } = await sbUser.auth.getUser();
        await sb.from("guardian_events").insert({ user_id: ud?.user?.id ?? null, event_type: "suspicious_activity", severity: "high", metadata: { kind: "malicious_upload_blocked", surface: "email_send", filename: String(scan.filename).slice(0, 200), reason: String(scan.reason).slice(0, 200) } });
      } catch { /* logging best-effort: el bloqueo ocurre igual */ }
      return json({ error: `Adjunto bloqueado (${scan.filename}): ${scan.reason}` });
    }

    // A-R8b · Rate-limit de envío (no aplica a borradores). FAIL-SAFE: solo se envía si rate_check devuelve ok===true.
    const uid0 = (await sbUser.auth.getUser()).data?.user?.id ?? null;
    if (!draft) {
      const { data: rl, error: rle } = await sb.rpc("email_send_rate_check", { p_mailbox: mailbox_id });
      const r = rl as { ok?: boolean; used?: number; limit?: number; window_minutes?: number } | null;
      if (rle || !r || r.ok !== true)
        return json({ error: r && r.ok === false ? `Límite de envío alcanzado (${r.used}/${r.limit} en ${r.window_minutes} min). Intentá más tarde.` : "No se pudo verificar el límite de envío" });
    }
    const recipients = [to, cc, bcc].filter(Boolean).join(",").split(",").map((s) => s.trim()).filter(Boolean).length;
    const logSend = async (via: string) => { try { await sb.rpc("email_send_log_record", { p_mailbox: mailbox_id, p_user: uid0, p_recipients: recipients, p_via: via }); } catch { /* registro best-effort: el envío ya ocurrió */ } };

    const mimeFor = (addr: string) => buildMime(addr, to ?? "", cc, bcc, subject, html, body, atts, in_reply_to, references);
    const { data: ic } = await sb.rpc("email_mailbox_imap_creds", { p_mailbox: mailbox_id });
    if (ic?.found) {
      if (draft) { // R5: guardar como borrador (APPEND a Drafts con \Draft), sin SMTP
        let saved = false; try { saved = await appendMime(ic.imap_host, ic.imap_port, ic.email, ic.password, "drafts", "\\Draft \\Seen", mimeFor(ic.email)); } catch { saved = false; }
        return saved ? json({ ok: true, saved_to_drafts: true }) : json({ error: "No se pudo guardar el borrador" });
      }
      const client = new SMTPClient({ connection: { hostname: ic.smtp_host, port: ic.smtp_port, tls: ic.smtp_port === 465, auth: { username: ic.email, password: ic.password } } });
      const smtpAtts = atts.map((a) => ({ filename: a.filename, content: a.b64, encoding: "base64" as const, contentType: a.type || "application/octet-stream" }));
      await client.send({ from: ic.email, to, ...(cc ? { cc } : {}), ...(bcc ? { bcc } : {}), subject: subject ?? "", content: body ?? " ", ...(html ? { html } : {}), ...(smtpAtts.length ? { attachments: smtpAtts } : {}), ...(in_reply_to ? { inReplyTo: in_reply_to, references: references ? `${references} ${in_reply_to}` : in_reply_to } : {}) });
      await client.close();
      // F2 · El SMTP ya ENTREGÓ. La copia a "Enviados" (APPEND re-sube todo el MIME) es pesada con adjuntos y hacía que
      // el Edge excediera su límite → el cliente veía "non-2xx" pese a que el correo llegó. Ahora respondemos YA y la
      // copia + el registro corren en segundo plano (waitUntil); si no hay runtime Edge, caemos a await (comportamiento local).
      const bg = (async () => { try { await appendMime(ic.imap_host, ic.imap_port, ic.email, ic.password, "sent", "\\Seen", mimeFor(ic.email)); } catch { /* best-effort */ } await logSend("smtp"); })();
      const er = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
      if (er?.waitUntil) er.waitUntil(bg); else await bg;
      return json({ ok: true, via: "smtp" });
    }
    const { data: tk } = await sb.rpc("email_mailbox_tokens", { p_mailbox: mailbox_id });
    if (tk?.found && tk.refresh) {
      const access = await gRefresh(tk.refresh);
      const raw = b64url(mimeFor(tk.email));
      if (draft) { // R5: crear borrador en Gmail
        const dr = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/drafts", { method: "POST", headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" }, body: JSON.stringify({ message: { raw } }) });
        return dr.ok ? json({ ok: true, saved_to_drafts: true }) : json({ error: `gmail_${dr.status}` });
      }
      const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" }, body: JSON.stringify({ raw }) });
      if (!r.ok) return json({ error: `gmail_${r.status}` });
      await logSend("gmail");
      return json({ ok: true, via: "gmail", saved_to_sent: true });
    }
    return json({ error: "El buzón no tiene credenciales conectadas" });
  } catch (e) {
    // status 200 a propósito: supabase-js descarta el body en non-2xx y el front perdería el motivo real; acotamos el texto.
    return json({ error: String((e as Error)?.message ?? e).slice(0, 300) });
  }
});
