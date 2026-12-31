import { supabase } from "@shared/lib/supabase";

const BUCKET = "deal-attachments";
const MAX = 10 * 1024 * 1024; // 10 MB

// DIR-4e·R2 · Sube un adjunto del deal al bucket PRIVADO deal-attachments/{dealId}/{uuid}.{ext}
// (política is_deal_party; AV-GLOBAL lo escanea). Devuelve path+name para atarlo al mensaje.
export async function uploadDealAttachment(dealId: string, file: File): Promise<{ path: string; name: string } | { error: string }> {
  if (file.size > MAX) return { error: "file_too_large" };
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const path = `${dealId}/${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return { error: up.error.message };
  return { path, name: file.name };
}

// DIR-4e·R2 · Envía un mensaje con adjunto (RPC definer gateado a las dos partes del deal). null = ok.
export async function sendDealAttachment(dealId: string, body: string, path: string, name: string): Promise<string | null> {
  const { error } = await supabase.rpc("send_deal_attachment", { _deal_id: dealId, _body: body, _attachment_path: path, _attachment_name: name });
  return error ? error.message : null;
}

// DIR-4e·R2 · URL firmada temporal (5 min) para descargar un adjunto privado; la policy de Storage valida membresía.
export async function signedAttachmentUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 300);
  return error ? null : data.signedUrl;
}
