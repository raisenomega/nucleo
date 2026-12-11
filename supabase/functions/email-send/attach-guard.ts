// B3 · Screening AUTORITATIVO de adjuntos en el Edge (la frontera real: el cliente puede saltarse B1).
// Cero tolerancia: allowlist + magic-bytes (ejecutables/scripts) + firma vs extensión + tamaño.
// AV opcional: si ATTACHMENT_SCAN_URL está seteado, escanea cada adjunto y bloquea si da positivo o falla.
export type Att = { filename: string; type: string; b64: string };
export type Screen = { ok: true } | { ok: false; filename: string; reason: string };

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(["pdf", "png", "jpg", "jpeg", "gif", "webp", "txt", "csv", "rtf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp"]);
const DANGER = new Set(["exe", "dll", "js", "mjs", "vbs", "bat", "cmd", "com", "scr", "ps1", "sh", "jar", "msi", "lnk", "html", "htm", "svg", "php", "app", "apk", "iso", "dmg", "docm", "xlsm", "pptm"]);

const ext = (n: string): string => { const i = n.lastIndexOf("."); return i < 0 ? "" : n.slice(i + 1).toLowerCase(); };
const headBytes = (b64: string): Uint8Array => {
  try { const bin = atob(b64.slice(0, 512).replace(/[^A-Za-z0-9+/]/g, "")); return Uint8Array.from(bin.slice(0, 384), (c) => c.charCodeAt(0)); }
  catch { return new Uint8Array(); }
};
const hex = (b: Uint8Array, n: number): string => Array.from(b.slice(0, n)).map((x) => x.toString(16).padStart(2, "0")).join("");
const isExe = (b: Uint8Array): boolean => { const h = hex(b, 4); return hex(b, 2) === "4d5a" || h === "7f454c46" || h === "cafebabe" || h === "feedface" || h === "cefaedfe" || h === "cffaedfe" || hex(b, 2) === "2321"; };
const activeMarkup = (b: Uint8Array): boolean => /<script|<svg|<!doctype html|<html|<\?php|<%/.test(new TextDecoder("latin1").decode(b).toLowerCase());
const MAGIC: Record<string, (b: Uint8Array) => boolean> = {
  pdf: (b) => hex(b, 4) === "25504446", png: (b) => hex(b, 4) === "89504e47", gif: (b) => hex(b, 4) === "47494638", webp: (b) => hex(b, 4) === "52494646",
  jpg: (b) => hex(b, 3) === "ffd8ff", jpeg: (b) => hex(b, 3) === "ffd8ff", rtf: (b) => hex(b, 5) === "7b5c727466",
  docx: (b) => hex(b, 4) === "504b0304", xlsx: (b) => hex(b, 4) === "504b0304", pptx: (b) => hex(b, 4) === "504b0304",
  odt: (b) => hex(b, 4) === "504b0304", ods: (b) => hex(b, 4) === "504b0304", odp: (b) => hex(b, 4) === "504b0304",
  doc: (b) => hex(b, 4) === "d0cf11e0", xls: (b) => hex(b, 4) === "d0cf11e0", ppt: (b) => hex(b, 4) === "d0cf11e0", txt: () => true, csv: () => true,
};

export function screenAttachments(atts: Att[]): Screen {
  for (const a of atts) {
    const e = ext(a.filename ?? "");
    const b = headBytes(a.b64 ?? "");
    if (!e || !ALLOWED.has(e)) return { ok: false, filename: a.filename, reason: `tipo no permitido .${e || "?"}` };
    if ((a.filename ?? "").toLowerCase().split(".").slice(1, -1).some((s) => DANGER.has(s))) return { ok: false, filename: a.filename, reason: "doble extensión" };
    if (Math.floor((a.b64?.length ?? 0) * 3 / 4) > MAX_BYTES) return { ok: false, filename: a.filename, reason: "demasiado grande" };
    if (isExe(b)) return { ok: false, filename: a.filename, reason: "ejecutable" };
    if (activeMarkup(b)) return { ok: false, filename: a.filename, reason: "contenido activo" };
    const sig = MAGIC[e]; if (!sig || !sig(b)) return { ok: false, filename: a.filename, reason: "firma no coincide con extensión" };
  }
  return { ok: true };
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64.replace(/[^A-Za-z0-9+/=]/g, ""));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

// Cloudmersive Virus Scan API: multipart inputFile + header Apikey; respuesta { CleanResult: bool }.
// FAIL-SAFE: solo CleanResult===true pasa; cualquier otra cosa (o no-200) bloquea.
async function scanCloudmersive(a: Att, key: string): Promise<{ ok: boolean; reason?: string }> {
  const fd = new FormData();
  fd.append("inputFile", new Blob([b64ToBytes(a.b64 ?? "") as BlobPart]), a.filename || "file");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch("https://api.cloudmersive.com/virus/scan/file", { method: "POST", headers: { Apikey: key }, body: fd, signal: ctrl.signal });
    if (!r.ok) return { ok: false, reason: `scanner_${r.status}` };
    const j = await r.json().catch(() => null) as { CleanResult?: boolean } | null;
    return j?.CleanResult === true ? { ok: true } : { ok: false, reason: "malware detectado" };
  } finally { clearTimeout(timer); }
}

// Contrato genérico (fallback): POST {filename,b64} → { malicious|clean|infected }.
async function scanGeneric(a: Att, url: string): Promise<{ ok: boolean; reason?: string }> {
  const key = Deno.env.get("ATTACHMENT_SCAN_KEY") ?? "";
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify({ filename: a.filename, b64: a.b64 }) });
  if (!r.ok) return { ok: false, reason: `scanner_${r.status}` };
  const j = await r.json().catch(() => ({})) as { malicious?: boolean; clean?: boolean; infected?: boolean };
  return (j?.malicious === true || j?.clean === false || j?.infected === true) ? { ok: false, reason: "malware detectado" } : { ok: true };
}

export async function scanAttachments(atts: Att[]): Promise<Screen> {
  if (atts.length === 0) return { ok: true };
  const cmKey = Deno.env.get("CLOUDMERSIVE_KEY");
  const url = Deno.env.get("ATTACHMENT_SCAN_URL");
  if (!cmKey && !url) return { ok: true }; // AV no configurado → quedan las defensas por firma/allowlist (screen)
  for (const a of atts) {
    try {
      const v = cmKey ? await scanCloudmersive(a, cmKey) : await scanGeneric(a, url!);
      if (!v.ok) return { ok: false, filename: a.filename, reason: v.reason ?? "malware detectado" };
    } catch { return { ok: false, filename: a.filename, reason: "scanner no disponible" }; }
  }
  return { ok: true };
}
