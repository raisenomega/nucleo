// DIR-R37j · Estado de "Mis citas" del tenant: carga las reservas propias (booker_user_id = auth.uid()).
import { useCallback, useEffect, useState } from "react";
import { listMyBookings, type TenantBooking } from "@shared/directorio/directorio-tenant-bookings";

export function useTenantBookings() {
  const [rows, setRows] = useState<TenantBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    const r = await listMyBookings();
    setRows(r); setLoading(false);
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, loading, reload };
}
