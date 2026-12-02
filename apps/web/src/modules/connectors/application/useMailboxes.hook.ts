import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type Mailbox = { id: string; email: string; label: string | null; status: string; provider?: string };
export type Employee = { id: string; name: string };
export type Discovered = { imap_host: string; imap_port: number; smtp_host: string; smtp_port: number; provider: string; source: string };

// Buzones por departamento (híbrido): Google (OAuth popup) o IMAP/SMTP (credenciales). Listar/asignar/borrar común.
export function useMailboxes() {
  const [list, setList] = useState<Mailbox[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    const { data } = await supabase.rpc("email_mailbox_list");
    setList((data as Mailbox[] | null) ?? []); setLoading(false);
  }, []);
  useEffect(() => {
    void refresh();
    void supabase.from("profiles").select("id,full_name,email").then(({ data }) => {
      const rows = (data as { id: string; full_name: string | null; email: string }[] | null) ?? [];
      setEmployees(rows.map((p) => ({ id: p.id, name: p.full_name || p.email })));
    });
  }, [refresh]);
  const connect = useCallback(async (email: string, label: string) => {
    const { data } = await supabase.functions.invoke("connector-oauth/start/email_mailbox", { body: { email, label } });
    const url = (data as { authorize_url?: string } | null)?.authorize_url;
    if (url) window.open(url, "mbx_oauth", "width=520,height=660");
    return !!url;
  }, []);
  const connectImap = useCallback(async (email: string, label: string, password: string, imapHost: string, smtpHost: string, imapPort?: number, smtpPort?: number) => {
    const { error } = await supabase.rpc("email_mailbox_connect_imap", { p_email: email, p_label: label, p_password: password, p_imap_host: imapHost, p_smtp_host: smtpHost, p_imap_port: imapPort, p_smtp_port: smtpPort });
    if (!error) await refresh();
    return !error;
  }, [refresh]);
  const autodiscover = useCallback(async (email: string): Promise<Discovered | null> => {
    const { data } = await supabase.functions.invoke("email-autodiscover", { body: { email } });
    const d = data as Discovered | null;
    return d?.imap_host ? d : null;
  }, []);
  const verifyImap = useCallback(async (email: string, password: string, imapHost: string, imapPort?: number): Promise<{ ok: boolean; error: string }> => {
    const { data, error } = await supabase.functions.invoke("email-verify", { body: { email, password, imap_host: imapHost, imap_port: imapPort } });
    const d = data as { ok?: boolean; error?: string } | null;
    return { ok: !!d?.ok, error: d?.error ?? (error ? error.message : "") };
  }, []);
  const assignees = useCallback(async (id: string): Promise<string[]> =>
    ((await supabase.rpc("email_mailbox_assignees", { p_mailbox: id })).data as string[] | null) ?? [], []);
  const assign = useCallback(async (id: string, ids: string[]) => { await supabase.rpc("email_mailbox_assign", { p_mailbox: id, p_user_ids: ids }); await refresh(); }, [refresh]);
  const remove = useCallback(async (id: string) => { await supabase.rpc("email_mailbox_delete", { p_mailbox: id }); await refresh(); }, [refresh]);
  return { list, employees, loading, refresh, connect, connectImap, autodiscover, verifyImap, assignees, assign, remove };
}
