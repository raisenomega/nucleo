// DIR-R37d · Estado de la reserva directa: carga config pública, calcula slots libres por servicio+día.
// DIR-R37g · La fecha arranca en el próximo día con disponibilidad (no "hoy" después de hora).
import { useEffect, useRef, useState } from "react";
import { getBookingConfig, getBusy, type BookingConfig } from "@shared/directorio/directorio-booking";
import { firstAvailableDate, slotsForDate } from "@shared/directorio/booking-slots";

const todayStr = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export function useProBooking(slug: string) {
  const [config, setConfig] = useState<BookingConfig | null>(null);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(todayStr);
  const [slots, setSlots] = useState<string[]>([]);
  const pinned = useRef(false);
  useEffect(() => { void getBookingConfig(slug).then((c) => { setConfig(c); if (c && c.services[0]) setServiceId(c.services[0].id); }); }, [slug]);
  useEffect(() => {
    const svc = config?.services.find((s) => s.id === serviceId);
    if (pinned.current || !config || !svc) return;
    pinned.current = true;
    setDate(firstAvailableDate(config.weeklySchedule, svc.durationMinutes, config.bufferMinutes, todayStr(), Date.now()));
  }, [config, serviceId]);
  useEffect(() => {
    const svc = config?.services.find((s) => s.id === serviceId);
    if (!config || !svc || !date) { setSlots([]); return; }
    const from = new Date(`${date}T00:00:00`); const to = new Date(from.getTime() + 86400000);
    let active = true;
    void getBusy(slug, from.toISOString(), to.toISOString()).then((busy) => {
      if (active) setSlots(slotsForDate(config.weeklySchedule, busy, date, svc.durationMinutes, config.bufferMinutes, Date.now()));
    });
    return () => { active = false; };
  }, [slug, config, serviceId, date]);
  return { config, serviceId, setServiceId, date, setDate, slots };
}
