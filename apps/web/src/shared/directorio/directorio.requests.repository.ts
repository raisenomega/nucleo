import { supabase } from "@shared/lib/supabase";
import type { ServiceRequestInput } from "./service-request";

// DIR-3a · Crea una solicitud de servicio vía RPC definer `create_service_request` (resuelve tenant por JWT y
// profesional por slug en el servidor). Devuelve el mensaje de error o null si todo bien.
export async function createServiceRequest(i: ServiceRequestInput): Promise<string | null> {
  const { error } = await supabase.rpc("create_service_request", {
    _slug: i.slug, _service_type: i.serviceType, _detail: i.detail,
    _contact_phone: i.contactPhone, _urgency: i.urgency,
  });
  return error ? error.message : null;
}
