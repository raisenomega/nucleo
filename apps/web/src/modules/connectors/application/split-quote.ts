// Separa el texto NUEVO de un correo de su cita anidada (líneas ">", precedidas del "On ... wrote:").
// Permite colapsar la cita (estilo Gmail) para no mostrar "varios hilos metidos dentro".
export type SplitBody = { text: string; quoted: string };

const isAttribution = (l: string): boolean => /^\s*On\b/.test(l) || /\bwrote:\s*$/.test(l) || /^\s*-{2,}\s*(Original|Mensaje)/i.test(l);

export function splitQuote(body: string): SplitBody {
  const lines = body.split("\n");
  let q = lines.findIndex((l) => l.trimStart().startsWith(">"));
  if (q < 0) return { text: body.trimEnd(), quoted: "" };
  // Incluir en la cita el bloque de atribución ("On ... wrote:") y las líneas en blanco justo encima.
  while (q - 1 >= 0 && (lines[q - 1]!.trim() === "" || isAttribution(lines[q - 1]!))) q--;
  const text = lines.slice(0, q).join("\n").trimEnd();
  const quoted = lines.slice(q).join("\n").trim();
  return { text, quoted };
}
