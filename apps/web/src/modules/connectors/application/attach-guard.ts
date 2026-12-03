// Sanitización de archivos subidos por "Dispositivo" (primera línea, en cliente). Cero tolerancia:
// allowlist de extensiones + magic-bytes (no confía en nombre/MIME) + bloqueo de ejecutables/scripts +
// doble extensión + nombre saneado + tamaño/cantidad. El enforce autoritativo vive en el Edge (fase B3). Puro.
import { ATTACH_MAX_BYTES } from "@connectors/application/attach.helpers";
import { isExecutable, hasActiveMarkup, signatureMismatch } from "@connectors/application/attach-signatures";

export const MAX_FILES = 10;
const ALLOWED = new Set(["pdf", "png", "jpg", "jpeg", "gif", "webp", "txt", "csv", "rtf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp"]);
const DANGER = new Set(["exe", "dll", "js", "mjs", "vbs", "bat", "cmd", "com", "scr", "ps1", "sh", "jar", "msi", "lnk", "html", "htm", "svg", "php", "app", "apk", "iso", "dmg", "docm", "xlsm", "pptm"]);

const ext = (name: string): string => { const i = name.lastIndexOf("."); return i < 0 ? "" : name.slice(i + 1).toLowerCase(); };

// Nombre seguro: sin path (../, / \), sin control/override RTL (U+202A–202E) ni nulls, colapsado y acotado.
export const sanitizeFilename = (name: string): string =>
  // eslint-disable-next-line no-control-regex -- intencional: elimina control chars + override RTL (U+202A–202E)
  (name.replace(/[/\\]/g, "_").replace(/[\u0000-\u001f\u007f‪-‮]/g, "").replace(/\s+/g, " ").trim() || "archivo").slice(0, 120);

export type GuardResult = { ok: true; filename: string } | { ok: false; reason: string };

// Verifica UN archivo. `head` = primeros bytes (≥512) para el sniff. `es` = idioma del mensaje.
export function checkFile(name: string, size: number, head: Uint8Array, es: boolean): GuardResult {
  const t = (a: string, b: string): GuardResult => ({ ok: false, reason: es ? a : b });
  const e = ext(name);
  if (!e || !ALLOWED.has(e)) return t(`Tipo no permitido: .${e || "?"}`, `Type not allowed: .${e || "?"}`);
  if (name.toLowerCase().split(".").slice(1, -1).some((s) => DANGER.has(s))) return t("Doble extensión sospechosa", "Suspicious double extension");
  if (size <= 0) return t("Archivo vacío", "Empty file");
  if (size > ATTACH_MAX_BYTES) return t("Archivo demasiado grande", "File too large");
  if (isExecutable(head)) return t("Ejecutable bloqueado", "Executable blocked");
  if (hasActiveMarkup(head)) return t("Contenido activo (script) bloqueado", "Active content blocked");
  if (signatureMismatch(e, head)) return t("El contenido no coincide con la extensión", "Content does not match extension");
  return { ok: true, filename: sanitizeFilename(name) };
}
