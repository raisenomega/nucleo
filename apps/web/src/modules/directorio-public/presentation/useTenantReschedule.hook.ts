// DIR-A3·R2b · Slots libres del pro para re-agendar (reusa booking-slots con la duración de la cita).
import { useEffect, useState } from "react";
import { getBookingConfig, getBusy, type BookingConfig } from "@shared/directorio/directorio-booking";
import { firstAvailableDate, slotsForDate } from "@shared/directorio/booking-slots";

const todayStr = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export function useTenantReschedule(slug: string, durationMinutes: number) {
  const [config, setConfig] = useState<BookingConfig | null>(null);
  const [date, setDate] = useState(todayStr);
  const [slots, setSlots] = useState<string[]>([]);
  useEffect(() => {
    void getBookingConfig(slug).then((c) => {
      setConfig(c);
      if (c) setDate(firstAvailableDate(c.weeklySchedule, durationMinutes, c.bufferMinutes, todayStr(), Date.now()));
    });
  }, [slug, durationMinutes]);
  useEffect(() => {
    if (!config || !date) { setSlots([]); return; }
    const from = new Date(`${date}T00:00:00`); const to = new Date(from.getTime() + 86400000);
    let active = true;
    void getBusy(slug, from.toISOString(), to.toISOString()).then((busy) => {
      if (active) setSlots(slotsForDate(config.weeklySchedule, busy, date, durationMinutes, config.bufferMinutes, Date.now()));
    });
    return () => { active = false; };
  }, [slug, config, date, durationMinutes]);
  return { config, date, setDate, slots };
}
