import { useCallback } from "react";
import { supabase } from "@shared/lib/supabase";

export type InboxMsg = { uid: string; seen: boolean; flagged: boolean; from: string; subject: string; date: string };
export type MailAction = "read" | "unread" | "star" | "unstar" | "delete" | "archive";
export type Attach = { filename: string; type: string; b64: string };

// C2b/C3: leer la bandeja y enviar desde un buzón vía Edge (email-inbox / email-send). Las credenciales NUNCA tocan el cliente.
export function useMailboxInbox() {
  const inbox = useCallback(async (mailboxId: string): Promise<{ messages: InboxMsg[]; error: string }> => {
    const { data, error } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "list" } });
    const d = data as { messages?: InboxMsg[]; error?: string } | null;
    return { messages: d?.messages ?? [], error: d?.error ?? (error ? error.message : "") };
  }, []);
  const body = useCallback(async (mailboxId: string, uid: string): Promise<string> => {
    const { data } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "body", uid } });
    const d = data as { text?: string; error?: string } | null;
    return d?.text || d?.error || "";
  }, []);
  const send = useCallback(async (mailboxId: string, to: string, subject: string, text: string, html?: string, attachments?: Attach[], cc?: string, bcc?: string): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-send", { body: { mailbox_id: mailboxId, to, subject, body: text, html, attachments, cc, bcc } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "No se pudo enviar"));
  }, []);
  const act = useCallback(async (mailboxId: string, uid: string, action: MailAction): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-action", { body: { mailbox_id: mailboxId, uid, action } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "acción falló"));
  }, []);
  return { inbox, body, send, act };
}
