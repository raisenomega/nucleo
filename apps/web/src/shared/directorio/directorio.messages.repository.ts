// DIR-4c · Mensajería in-house atada al deal. RPCs definer gateadas a las dos partes.
import { supabase } from "@shared/lib/supabase";
import type { DealMessage } from "./deal.types";

interface MsgRow { id: string; body: string | null; created_at: string; mine: boolean; attachment_path: string | null; attachment_name: string | null; }

export async function listDealMessages(dealId: string): Promise<DealMessage[]> {
  const { data, error } = await supabase.rpc("list_deal_messages", { _deal_id: dealId });
  if (error) throw new Error(error.message);
  return ((data as MsgRow[] | null) ?? []).map((m) => ({
    id: m.id, body: m.body ?? "", createdAt: m.created_at, mine: m.mine,
    attachmentPath: m.attachment_path ?? null, attachmentName: m.attachment_name ?? null,
  }));
}

export async function sendDealMessage(dealId: string, body: string): Promise<string | null> {
  const { error } = await supabase.rpc("send_deal_message", { _deal_id: dealId, _body: body });
  return error ? error.message : null;
}
