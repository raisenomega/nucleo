import { attachFromBlob } from "@connectors/application/attach.helpers";
import { checkFile, MAX_FILES } from "@connectors/application/attach-guard";
import { reportUploadBlocked } from "@connectors/infrastructure/report-upload-event";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Orquesta el upload por "Dispositivo": sanitiza cada archivo (B1), reporta los bloqueos a Guardian (B2) y
// devuelve los adjuntos SEGUROS + el primer error para la UI. Respeta el tope MAX_FILES (ya + nuevos).
export async function processDeviceFiles(fl: FileList | null, already: number, es: boolean): Promise<{ added: Attach[]; error: string }> {
  const added: Attach[] = [];
  let error = "";
  for (const f of Array.from(fl ?? [])) {
    if (already + added.length >= MAX_FILES) { error = es ? "Máximo 10 archivos adjuntos" : "Max 10 attachments"; break; }
    const head = new Uint8Array(await f.slice(0, 512).arrayBuffer());
    const v = checkFile(f.name, f.size, head, es);
    if (!v.ok) { error = `${f.name}: ${v.reason}`; void reportUploadBlocked(f.name, v.reason); continue; }
    added.push(await attachFromBlob(f, v.filename));
  }
  return { added, error };
}
