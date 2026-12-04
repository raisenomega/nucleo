// B1 · Sanitización en cliente de los inputs de Soporte (asunto + descripción). Mismo rigor que el
// paperclip de email: quita control chars y override RTL (U+202A–202E), sin CR/LF en el asunto
// (anti header-injection), tope de longitud; detecta markup activo (script/handlers/js:) para que la
// capa de presentación lo reporte a Guardian (B2). Puro: sin imports de infra. El escape para render
// final lo hace escapeHtml; el saneo autoritativo al enviar vive en el servidor (B3, pendiente).

export const SUBJECT_MAX = 150;
export const BODY_MAX = 5000;

// Control chars salvo \t \n \r, más override bidi RTL. (El asunto además colapsa CR/LF a espacio.)
// eslint-disable-next-line no-control-regex -- intencional: elimina control + override RTL
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f‪-‮]/g;
// eslint-disable-next-line no-control-regex -- heurística de markup activo para REPORTE (no muta el texto)
const THREAT = /<\s*script|<\s*iframe|javascript:|data:text\/html|on\w+\s*=|\u0000/i;

export const hasThreat = (s: string): boolean => THREAT.test(s ?? "");

export const sanitizeSubject = (s: string): string =>
  (s ?? "").replace(CTRL, "").replace(/[\r\n]+/g, " ").replace(/\s{2,}/g, " ").trimStart().slice(0, SUBJECT_MAX);

export const sanitizeBody = (s: string): string =>
  (s ?? "").replace(CTRL, "").replace(/\r\n?/g, "\n").replace(/\n{4,}/g, "\n\n\n").slice(0, BODY_MAX);
