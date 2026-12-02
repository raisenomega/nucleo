// email-verify · prueba el login IMAP de un buzón ANTES de guardarlo (evita "conectar" con clave incorrecta).
// Devuelve { ok:true } o { ok:false, error:"<mensaje real del servidor>" }. NO toca BD ni Vault; la clave que
// el usuario escribió viaja una vez por HTTPS solo para la prueba y no se almacena aquí.
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
const encTx = new TextEncoder();
const q = (s: string) => s.replace(/([\\"])/g, "\\$1"); // escapa \ y " para el quoted-string de IMAP

async function readTagged(conn: Deno.Conn, tag: string): Promise<string> {
  const d = new TextDecoder("utf-8", { fatal: false }); let buf = ""; const tmp = new Uint8Array(16384);
  for (let g = 0; g < 4000; g++) {
    for (const line of buf.split("\r\n")) if (line.startsWith(tag + " ")) return buf;
    const n = await conn.read(tmp); if (n === null) return buf;
    buf += d.decode(tmp.subarray(0, n), { stream: true });
  }
  return buf;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { email, password, imap_host, imap_port } = await req.json() as { email?: string; password?: string; imap_host?: string; imap_port?: number };
    if (!email || !password || !imap_host) return json({ ok: false, error: "faltan datos" });
    const conn = await Deno.connectTls({ hostname: imap_host, port: imap_port || 993 });
    try {
      await conn.read(new Uint8Array(8192)); // saludo
      await conn.write(encTx.encode(`a1 LOGIN "${q(email)}" "${q(password)}"\r\n`));
      const r = await readTagged(conn, "a1");
      if (/a1 OK/i.test(r)) return json({ ok: true });
      const line = r.split("\r\n").find((l) => l.startsWith("a1 ")) ?? "";
      const msg = line.replace(/^a1 (NO|BAD)\s*/i, "").replace(/^\[[^\]]*\]\s*/, "").trim();
      return json({ ok: false, error: msg || "Autenticación rechazada por el servidor" });
    } finally { try { await conn.write(encTx.encode("a9 LOGOUT\r\n")); } catch { /* noop */ } try { conn.close(); } catch { /* noop */ } }
  } catch (e) {
    return json({ ok: false, error: `No se pudo conectar al servidor IMAP (${String((e as Error)?.message ?? e)})` });
  }
});
