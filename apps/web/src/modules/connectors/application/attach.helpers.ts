import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Primitiva de adjuntos (compartida por A/B/C del compositor de correo).
// Ley global: un archivo de hasta este tamaño viaja como binario adjunto;
// más grande, como enlace firmado (signed URL) en el cuerpo. Toque enterprise.
export const ATTACH_MAX_BYTES = 10 * 1024 * 1024;

// ¿Conviene enlace firmado en vez de binario por tamaño? (lógica pura, testeable)
export const preferLink = (bytes: number): boolean => bytes > ATTACH_MAX_BYTES;

// Quita el prefijo "data:...;base64," de un data URL y deja solo el base64. (pura)
export const stripDataUrl = (dataUrl: string): string => dataUrl.slice(dataUrl.indexOf(",") + 1);

// Blob → Attach (base64). Lo usan "Documento de Núcleo" (PDF al vuelo) y "Archivo" binario.
export function attachFromBlob(blob: Blob, filename: string, type?: string): Promise<Attach> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve({ filename, type: type || blob.type || "application/octet-stream", b64: stripDataUrl(String(r.result)) });
    r.onerror = () => reject(r.error ?? new Error("read_fail"));
    r.readAsDataURL(blob);
  });
}
