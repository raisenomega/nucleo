// email-send · C3 "enviar". Autoriza al usuario (email_mailbox_can_use) y manda por el camino del buzón:
//  - provider imap  → SMTP del propio tenant (denomailer) con la clave guardada en Vault.
//  - provider google → gmail.send con el token OAuth (refresh on the fly).
// NO expone credenciales al cliente: éstas solo las lee el service_role dentro del Edge, tras autorizar.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const URL_ = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const { mailbox_id, to, cc, bcc, subject, body, html, attachments, in_reply_to } = await req.json() as { mailbox_id?: string; to?: string; cc?: string; bcc?: string; subject?: string; body?: string; html?: string; attachments?: { filename: string; type: string; b64: string }[]; in_reply_to?: string };
    if (!mailbox_id || !to || !(subject || body)) return json({ error: "faltan datos" });
    const sbUser = createClient(URL_, ANON, { global: { headers: { Authorization: authz } } });
    const { data: can } = await sbUser.rpc("email_mailbox_can_use", { p_mailbox: mailbox_id });
    if (!can) return json({ error: "No autorizado para este buzón" });
    const sb = createClient(URL_, SERVICE);

    const { data: ic } = await sb.rpc("email_mailbox_imap_creds", { p_mailbox: mailbox_id });
    if (ic?.found) {
      const client = new SMTPClient({ connection: { hostname: ic.smtp_host, port: ic.smtp_port, tls: ic.smtp_port === 465, auth: { username: ic.email, password: ic.password } } });
      const atts = (attachments ?? []).map((a) => ({ filename: a.filename, content: a.b64, encoding: "base64" as const, contentType: a.type || "application/octet-stream" }));
      await client.send({ from: ic.email, to, ...(cc ? { cc } : {}), ...(bcc ? { bcc } : {}), subject: subject ?? "", content: body ?? " ", ...(html ? { html } : {}), ...(atts.length ? { attachments: atts } : {}) });
      await client.close();
      return json({ ok: true, via: "smtp" });
    }
    const { data: tk } = await sb.rpc("email_mailbox_tokens", { p_mailbox: mailbox_id });
    if (tk?.found && tk.refresh) {
      const access = await gRefresh(tk.refresh);
      const atts = attachments ?? [];
      const ctype = `text/${html ? "html" : "plain"}; charset="UTF-8"`;
      const hdr = [`From: ${tk.email}`, `To: ${to}`, `Subject: ${subject ?? ""}`, "MIME-Version: 1.0"];
      if (cc) hdr.push(`Cc: ${cc}`); if (bcc) hdr.push(`Bcc: ${bcc}`);
      if (in_reply_to) { hdr.push(`In-Reply-To: ${in_reply_to}`, `References: ${in_reply_to}`); }
      let mime: string;
      if (atts.length === 0) { hdr.push(`Content-Type: ${ctype}`); mime = hdr.join("\r\n") + "\r\n\r\n" + (html || body || ""); }
      else {
        const bd = "bnd_" + Math.random().toString(36).slice(2);
        hdr.push(`Content-Type: multipart/mixed; boundary="${bd}"`);
        mime = hdr.join("\r\n") + `\r\n\r\n--${bd}\r\nContent-Type: ${ctype}\r\n\r\n${html || body || ""}\r\n`;
        for (const a of atts) mime += `--${bd}\r\nContent-Type: ${a.type || "application/octet-stream"}; name="${a.filename}"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="${a.filename}"\r\n\r\n${a.b64}\r\n`;
        mime += `--${bd}--`;
      }
      const raw = b64url(mime);
      const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" }, body: JSON.stringify({ raw }) });
      if (!r.ok) return json({ error: `gmail_${r.status}` });
      return json({ ok: true, via: "gmail" });
    }
    return json({ error: "El buzón no tiene credenciales conectadas" });
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) });
  }
});
