import { DAY_KEYS, type DayKey, type TimeRange, type WeeklySchedule } from "@shared/directorio/directorio-agenda";

// DIR-R37d · Generación pura de slots libres estilo Calendly. Los HH:MM del horario semanal se interpretan
// en hora local del navegador (v1 asume mismo timezone pro/cliente, PR). conflicto/bloqueo se re-validan server-side.
export interface BusyRange { readonly startsAt: string; readonly endsAt: string; }

export function dayKeyOf(date: string): DayKey {
  const d = new Date(`${date}T00:00:00`).getDay(); // 0=Dom..6=Sab
  return DAY_KEYS[(d + 6) % 7] as DayKey;
}

export function generateSlots(
  ranges: TimeRange[], busy: BusyRange[],
  opts: { date: string; durationMinutes: number; bufferMinutes: number; nowMs: number },
): string[] {
  const dur = Math.max(opts.durationMinutes, 5) * 60000;
  const step = (Math.max(opts.durationMinutes, 5) + Math.max(opts.bufferMinutes, 0)) * 60000;
  const toMs = (hhmm: string) => new Date(`${opts.date}T${hhmm}:00`).getTime();
  const out: string[] = [];
  for (const r of ranges) {
    const end = toMs(r.to);
    for (let t = toMs(r.from); t + dur <= end; t += step) {
      const s = t, e = t + dur;
      const clash = busy.some((b) => s < Date.parse(b.endsAt) && Date.parse(b.startsAt) < e);
      if (s >= opts.nowMs && !clash) out.push(new Date(s).toISOString());
    }
  }
  return out;
}

export function slotsForDate(schedule: WeeklySchedule, busy: BusyRange[], date: string, durationMinutes: number, bufferMinutes: number, nowMs: number): string[] {
  const ranges = schedule[dayKeyOf(date)] ?? [];
  return generateSlots(ranges, busy, { date, durationMinutes, bufferMinutes, nowMs });
}
