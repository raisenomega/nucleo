import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type Mailbox = { id: string; email: string; label: string | null; status: string };
export type Employee = { id: string; name: string };

// Buzones de correo por departamento: listar (visibles al rol), conectar (OAuth popup), asignar empleados, borrar.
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
  const assignees = useCallback(async (id: string): Promise<string[]> =>
    ((await supabase.rpc("email_mailbox_assignees", { p_mailbox: id })).data as string[] | null) ?? [], []);
  const assign = useCallback(async (id: string, ids: string[]) => { await supabase.rpc("email_mailbox_assign", { p_mailbox: id, p_user_ids: ids }); await refresh(); }, [refresh]);
  const remove = useCallback(async (id: string) => { await supabase.rpc("email_mailbox_delete", { p_mailbox: id }); await refresh(); }, [refresh]);
  return { list, employees, loading, refresh, connect, assignees, assign, remove };
}
