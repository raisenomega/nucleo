// Dentro de <script> el HTML es texto crudo: la secuencia de cierre del elemento lo termina aunque vaya en una cadena JSON.
// Las entidades (&lt;) no sirven: ahí no se decodifican y romperían el JSON; \uXXXX sí es un escape JSON válido.
const toUnicodeEscape = (c: string): string => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`;

export function jsonForScript(value: object): string {
  return JSON.stringify(value).replace(/[<>&\u{2028}\u{2029}]/gu, toUnicodeEscape);
}
