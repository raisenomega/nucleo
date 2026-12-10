import { supabase } from "@shared/lib/supabase";

// Envío de cotización: RPCs de la migración 122 (SECURITY DEFINER).
export type ApprovalToken = { tokenPlain: string; approvalUrl: string; expiresAt: string };

// Acuña el token de aprobación. null si error o rate_limited (data.error='rate_limited').
export async function createApprovalToken(quoteId: string): Promise<ApprovalToken | null> {
  const { data, error } = await supabase.rpc("create_quote_approval_token", { p_quote_id: quoteId });
  const d = data as { token_plain?: string; approval_url?: string; expires_at?: string; error?: string } | null;
  if (error || !d || d.error || !d.token_plain || !d.approval_url || !d.expires_at) return null;
  return { tokenPlain: d.token_plain, approvalUrl: d.approval_url, expiresAt: d.expires_at };
}

// Estado honesto del email: 'sent' entregó, 'failed' Resend/excepción, 'no_key' sin API key,
// 'no_email' cotización sin correo, 'skipped' no se pidió email. null = la RPC falló entera.
export type EmailDelivery = "sent" | "failed" | "no_key" | "no_email" | "skipped";

// Marca la cotización como enviada + dispara email si 'email' está en canales. Devuelve el estado real.
export async function markQuoteSent(quoteId: string, channels: string[], tokenPlain: string, message: string): Promise<EmailDelivery | null> {
  const { data, error } = await supabase.rpc("send_quote", {
    p_quote_id: quoteId, p_channels: channels, p_token_plain: tokenPlain, p_message: message,
  });
  if (error) return null;
  return ((data as { email?: EmailDelivery } | null)?.email ?? "skipped");
}

// Guarda la signed URL del PDF (o NULL si el render/subida falló) para exponerla en /aprobar.
export async function savePdfUrl(quoteId: string, url: string | null, expiresAt: string | null): Promise<void> {
  await supabase.from("quotes").update({ pdf_url: url, pdf_url_expires_at: expiresAt }).eq("id", quoteId);
}
