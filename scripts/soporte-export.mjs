#!/usr/bin/env node
// NÚCLEO · Export de casos abiertos del Centro de Ayuda -> docs-nucleo/soporteDEV.md (gitignored, NO se commitea).
// Lo lee Claude Code para resolver de primera línea lo aplicable al código. Solo lectura (bypassa RLS vía
// service-role). Requiere VITE_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY en .env.local. Correr: npm run soporte:export
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan VITE_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY. Agrega la service-role a .env.local (gitignored).");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const OUT = "docs-nucleo/soporteDEV.md";
const NIL = "00000000-0000-0000-0000-000000000000";
const ST = { open: "Abierto", answered: "Respondido", closed: "Cerrado" };
const SS = { todo: "Pendiente", doing: "En curso", done: "Hecho" };
const quote = (s) => s.split("\n").map((l) => `> ${l}`).join("\n");
const oneLine = (s) => s.replace(/\s+/g, " ").trim();
const dt = (s) => String(s).slice(0, 16).replace("T", " ");

async function main() {
  const { data: reqs, error } = await db.from("help_requests")
    .select("id, tenant_id, kind, subject, body, status, screenshot, created_at")
    .neq("status", "closed").order("created_at", { ascending: true });
  if (error) { console.error("Error leyendo help_requests:", error.message); process.exit(1); }
  const list = reqs ?? [];
  const ids = list.length ? list.map((r) => r.id) : [NIL];
  const tids = [...new Set(list.map((r) => r.tenant_id))];
  const [tn, msgs, steps, devs] = await Promise.all([
    db.from("tenants").select("id, legal_name, display_name, business_type, status").in("id", tids.length ? tids : [NIL]),
    db.from("help_request_messages").select("request_id, author_role, body, created_at").in("request_id", ids).order("created_at", { ascending: true }),
    db.from("help_request_steps").select("request_id, title, status, assignee_id, position").in("request_id", ids).order("position", { ascending: true }),
    db.from("profiles").select("id, full_name"),
  ]);
  const tMap = new Map((tn.data ?? []).map((t) => [t.id, t]));
  const dMap = new Map((devs.data ?? []).map((d) => [d.id, d.full_name]));
  writeFileSync(OUT, build(list, tMap, msgs.data ?? [], steps.data ?? [], dMap), "utf8");
  console.log(`OK · ${list.length} caso(s) abierto(s) -> ${OUT}`);
}

function build(reqs, tMap, msgs, steps, dMap) {
  let md = `# soporteDEV — casos abiertos del Centro de Ayuda\n\n`
    + `> Generado ${dt(new Date().toISOString())} por \`npm run soporte:export\`. Gitignored — NO se commitea.\n`
    + `> ${reqs.length} caso(s) no cerrado(s). Claude Code: resolver de primera línea lo aplicable al código.\n\n`;
  if (!reqs.length) return md + "_Sin casos abiertos._\n";
  for (const r of reqs) {
    const t = tMap.get(r.tenant_id) ?? {};
    md += `---\n\n## ${r.subject || "(sin asunto)"} · ${ST[r.status] ?? r.status}\n`;
    md += `- **Tenant:** ${t.display_name || t.legal_name || r.tenant_id}${t.business_type ? ` (${t.business_type})` : ""}\n`;
    md += `- **Tipo:** ${r.kind} · **Creado:** ${dt(r.created_at)}${r.screenshot ? " · (tiene captura)" : ""}\n`;
    if (r.body) md += `\n**Reporte:**\n\n${quote(r.body)}\n`;
    const th = msgs.filter((m) => m.request_id === r.id);
    if (th.length) { md += `\n**Hilo:**\n`; for (const m of th) md += `- _${m.author_role === "dev" ? "Desarrollo" : "Cliente"}:_ ${oneLine(m.body)}\n`; }
    const sp = steps.filter((s) => s.request_id === r.id);
    if (sp.length) { md += `\n**Pasos:**\n`; for (const s of sp) md += `- [${s.status === "done" ? "x" : " "}] ${s.title} — ${SS[s.status] ?? s.status}${s.assignee_id ? ` · ${dMap.get(s.assignee_id) ?? "?"}` : ""}\n`; }
    md += "\n";
  }
  return md;
}

main().catch((e) => { console.error(e); process.exit(1); });
