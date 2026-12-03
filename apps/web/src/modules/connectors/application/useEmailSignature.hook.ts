import { useCallback } from "react";
import { supabase } from "@shared/lib/supabase";
import type { Social, Template } from "@connectors/application/signature-template";

export type SigProfile = { title: string; phone: string; socials: Social[]; template: Template };
export type SigContext = {
  ok?: boolean; name?: string; title?: string; phone?: string; socials?: Social[]; avatar?: string; template?: Template;
  department?: string; email?: string; company?: string; company_phone?: string; address?: string;
};

// R7a: datos de firma del empleado (get/set) + contexto resuelto por buzón (nombre+depto+identidad).
export function useEmailSignature() {
  const get = useCallback(async (): Promise<SigProfile> => {
    const { data } = await supabase.rpc("email_signature_get");
    const d = data as SigContext | null;
    return { title: d?.title ?? "", phone: d?.phone ?? "", socials: d?.socials ?? [], template: d?.template ?? "classic" };
  }, []);
  const save = useCallback(async (p: SigProfile): Promise<string> => {
    const { error } = await supabase.rpc("email_signature_set", { p_title: p.title, p_phone: p.phone, p_socials: p.socials, p_template: p.template });
    return error ? error.message : "";
  }, []);
  const context = useCallback(async (mailboxId: string): Promise<SigContext | null> => {
    const { data } = await supabase.rpc("email_signature_context", { p_mailbox: mailboxId });
    return data as SigContext | null;
  }, []);
  return { get, save, context };
}
