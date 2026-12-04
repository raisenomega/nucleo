import { useCallback } from "react";
import { supabase } from "@shared/lib/supabase";

export type InboxMsg = { uid: string; seen: boolean; flagged: boolean; from: string; subject: string; date: string; messageId: string; references?: string; inReplyTo?: string; folder?: string; mine?: boolean };
export type MailAction = "read" | "unread" | "star" | "unstar" | "delete" | "archive";
export type Attach = { filename: string; type: string; b64: string };
export type AttMeta = { idx: number; filename: string; type: string; size: number };
export type FolderInfo = { name: string; flags: string; total: number; unseen: number };

// C2b/C3: leer la bandeja y enviar desde un buzón vía Edge (email-inbox / email-send). Las credenciales NUNCA tocan el cliente.
export function useMailboxInbox() {
  const inbox = useCallback(async (mailboxId: string, folder = "INBOX", page = 0): Promise<{ messages: InboxMsg[]; sent: InboxMsg[]; total: number; error: string }> => {
    const { data, error } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "list", folder, page } });
    const d = data as { messages?: InboxMsg[]; sent?: InboxMsg[]; total?: number; error?: string } | null;
    return { messages: d?.messages ?? [], sent: d?.sent ?? [], total: d?.total ?? 0, error: d?.error ?? (error ? error.message : "") };
  }, []);
  const search = useCallback(async (mailboxId: string, query: string, folder = "INBOX", page = 0): Promise<{ messages: InboxMsg[]; total: number; error: string }> => {
    const { data, error } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "search", query, folder, page } });
    const d = data as { messages?: InboxMsg[]; total?: number; error?: string } | null;
    return { messages: d?.messages ?? [], total: d?.total ?? 0, error: d?.error ?? (error ? error.message : "") };
  }, []);
  const folders = useCallback(async (mailboxId: string): Promise<FolderInfo[]> => {
    const { data } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "folders" } });
    return (data as { folders?: FolderInfo[] } | null)?.folders ?? [];
  }, []);
  const createFolder = useCallback(async (mailboxId: string, name: string, parent?: string): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "create_folder", folder_name: name, parent } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "no se pudo crear"));
  }, []);
  const body = useCallback(async (mailboxId: string, uid: string, folder = "INBOX"): Promise<{ text: string; html: string; attachments: AttMeta[]; to: string; cc: string; bcc: string }> => {
    const { data } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "body", uid, folder } });
    const d = data as { text?: string; html?: string; attachments?: AttMeta[]; to?: string; cc?: string; bcc?: string; error?: string } | null;
    return { text: d?.text || d?.error || "", html: d?.html ?? "", attachments: d?.attachments ?? [], to: d?.to ?? "", cc: d?.cc ?? "", bcc: d?.bcc ?? "" };
  }, []);
  const attachment = useCallback(async (mailboxId: string, uid: string, idx: number, folder = "INBOX"): Promise<Attach | null> => {
    const { data } = await supabase.functions.invoke("email-inbox", { body: { mailbox_id: mailboxId, action: "attachment", uid, folder, att_index: idx } });
    const d = data as { filename?: string; type?: string; b64?: string } | null;
    return d?.b64 ? { filename: d.filename ?? "adjunto", type: d.type ?? "application/octet-stream", b64: d.b64 } : null;
  }, []);
  const send = useCallback(async (mailboxId: string, to: string, subject: string, text: string, html?: string, attachments?: Attach[], cc?: string, bcc?: string, inReplyTo?: string, references?: string): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-send", { body: { mailbox_id: mailboxId, to, subject, body: text, html, attachments, cc, bcc, in_reply_to: inReplyTo, references } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "No se pudo enviar"));
  }, []);
  const saveDraft = useCallback(async (mailboxId: string, to: string, subject: string, text: string, html?: string, attachments?: Attach[], cc?: string, bcc?: string): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-send", { body: { mailbox_id: mailboxId, to, subject, body: text, html, attachments, cc, bcc, draft: true } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "No se pudo guardar el borrador"));
  }, []);
  const act = useCallback(async (mailboxId: string, uid: string, action: MailAction, folder = "INBOX"): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-action", { body: { mailbox_id: mailboxId, uid, action, folder } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "acción falló"));
  }, []);
  const move = useCallback(async (mailboxId: string, uid: string, target: string, folder = "INBOX"): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("email-action", { body: { mailbox_id: mailboxId, uid, action: "move", folder, target } });
    const d = data as { ok?: boolean; error?: string } | null;
    return d?.ok ? "" : (d?.error ?? (error ? error.message : "no se pudo mover"));
  }, []);
  return { inbox, search, folders, createFolder, body, attachment, send, saveDraft, act, move };
}
