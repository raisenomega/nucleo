// DIR-R37j · Estado de "Mis citas" del tenant: carga las reservas propias (booker_user_id = auth.uid()).
import { useEffect, useState } from "react";
import { listMyBookings, type TenantBooking } from "@shared/directorio/directorio-tenant-bookings";

export function useTenantBookings() {
  const [rows, setRows] = useState<TenantBooking[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void listMyBookings().then((r) => { if (on) { setRows(r); setLoading(false); } });
    return () => { on = false; };
  }, []);
  return { rows, loading };
}
