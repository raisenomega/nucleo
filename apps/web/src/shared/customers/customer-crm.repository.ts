import { supabase } from "@shared/lib/supabase";

// Vista CRM admin de clientes del portal. Lee tablas existentes (staff RLS por tenant). Sin tablas nuevas.
type Row = Record<string, unknown>;
const s = (v: unknown) => (v as string | null) ?? "";
const n = (v: unknown) => Number(v ?? 0);

export interface CustomerBase {
  id: string; userId: string; fullName: string; email: string; phone: string; address: string; city: string; state: string; zipCode: string;
  contactPreference: string; notesForTeam: string; photoUrl: string; isActive: boolean; createdAt: string;
  source: string; displayName: string; companyName: string; taxId: string; customerType: string; creditLimit: number; paymentTerms: string;
  segmentId: string; discountPct: number; onHold: boolean; holdReason: string;
}
export interface OrderLite { customerId: string; email: string; total: number; status: string; paidAt: string | null; createdAt: string }
export interface ReviewLite { profileId: string; rating: number }
export interface InvoiceLite { customerId: string; email: string; total: number; status: string; balance: number }

export async function fetchCustomers(tenantId: string): Promise<CustomerBase[]> {
  const { data } = await supabase.from("customer_profiles").select("id, user_id, full_name, email, phone, address, city, state, zip_code, contact_preference, notes_for_team, photo_url, is_active, created_at, source, display_name, company_name, tax_id, customer_type, credit_limit, payment_terms, segment_id, discount_pct, on_hold, hold_reason").eq("tenant_id", tenantId).order("created_at", { ascending: false });
  return ((data as Row[] | null) ?? []).map((r) => ({ id: r.id as string, userId: s(r.user_id), fullName: s(r.full_name), email: s(r.email), phone: s(r.phone), address: s(r.address), city: s(r.city), state: s(r.state), zipCode: s(r.zip_code), contactPreference: s(r.contact_preference), notesForTeam: s(r.notes_for_team), photoUrl: s(r.photo_url), isActive: r.is_active !== false, createdAt: s(r.created_at),
    source: s(r.source) || "portal", displayName: s(r.display_name), companyName: s(r.company_name), taxId: s(r.tax_id), customerType: s(r.customer_type) || "individual", creditLimit: n(r.credit_limit), paymentTerms: s(r.payment_terms) || "immediate",
    segmentId: s(r.segment_id), discountPct: n(r.discount_pct), onHold: r.on_hold === true, holdReason: s(r.hold_reason) }));
}
export async function fetchOrders(tenantId: string): Promise<OrderLite[]> {
  const { data } = await supabase.from("tenant_landing_orders").select("customer_id, customer_email, total, status, paid_at, created_at").eq("tenant_id", tenantId);
  return ((data as Row[] | null) ?? []).map((r) => ({ customerId: s(r.customer_id), email: s(r.customer_email), total: n(r.total), status: s(r.status), paidAt: (r.paid_at as string) ?? null, createdAt: s(r.created_at) }));
}
export async function fetchReviews(tenantId: string): Promise<ReviewLite[]> {
  const { data } = await supabase.from("customer_reviews").select("customer_profile_id, rating").eq("tenant_id", tenantId);
  return ((data as Row[] | null) ?? []).map((r) => ({ profileId: s(r.customer_profile_id), rating: n(r.rating) }));
}
export async function fetchInvoices(tenantId: string): Promise<InvoiceLite[]> {
  const { data } = await supabase.from("invoices").select("customer_id, email, total, status, balance").eq("tenant_id", tenantId);
  return ((data as Row[] | null) ?? []).map((r) => ({ customerId: s(r.customer_id), email: s(r.email), total: n(r.total), status: s(r.status), balance: n(r.balance) }));
}
// R8: facturado REAL por cliente = ingreso atribuido de TODOS los canales (ruta/factura/web/recurrente),
// no solo órdenes web. RPC definer devuelve { customer_id: total } sin exponer las líneas de income.
export async function fetchCustomerBilling(): Promise<Record<string, number>> {
  const { data } = await supabase.rpc("get_customer_billing");
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries((data as Record<string, unknown> | null) ?? {})) out[k] = Number(v ?? 0);
  return out;
}
export async function replyReview(id: string, reply: string): Promise<boolean> {
  const { error } = await supabase.from("customer_reviews").update({ reply, replied_at: new Date().toISOString() }).eq("id", id);
  return !error;
}
// 5b: ambos rutean a update_customer (RPC definer, gate customers.edit). El UPDATE directo fallaba en silencio:
// no hay policy de UPDATE para staff en customer_profiles → 0 filas y la UI mentía "guardado".
export async function setCustomerActive(id: string, active: boolean): Promise<boolean> {
  const { error } = await supabase.rpc("update_customer", { _customer_id: id, _payload: { is_active: active } });
  return !error;
}
export async function saveCustomerNote(id: string, note: string): Promise<boolean> {
  const { error } = await supabase.rpc("update_customer", { _customer_id: id, _payload: { notes_for_team: note } });
  return !error;
}

export type CustomerPayload = Record<string, string | number | null>;
export async function createCustomer(payload: CustomerPayload): Promise<string | null> {
  const { error } = await supabase.rpc("create_customer", { _payload: payload });
  return error ? error.message : null;
}
export async function updateCustomer(id: string, payload: CustomerPayload): Promise<string | null> {
  const { error } = await supabase.rpc("update_customer", { _customer_id: id, _payload: payload });
  return error ? error.message : null;
}
