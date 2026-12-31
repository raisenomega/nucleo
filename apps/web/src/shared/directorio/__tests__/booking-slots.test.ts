import { describe, expect, it, vi } from "vitest";

// booking-slots importa DAY_KEYS de directorio-agenda, que importa el cliente supabase al cargar.
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: vi.fn() } }));

import { dayKeyOf, firstAvailableDate, generateSlots, slotsForDate } from "@shared/directorio/booking-slots";

// nowMs anclado antes del día de prueba para que nada quede "en el pasado".
const NOW = Date.parse("2027-01-01T00:00:00.000Z");
const local = (date: string, hhmm: string) => new Date(`${date}T${hhmm}:00`).toISOString();

describe("booking-slots: generación pura de slots Calendly", () => {
  it("dayKeyOf mapea el día de semana (2027-01-04 = lunes)", () => {
    expect(dayKeyOf("2027-01-04")).toBe("mon");
    expect(dayKeyOf("2027-01-03")).toBe("sun");
  });

  it("generateSlots trocea el rango por duración+buffer y descarta ocupados", () => {
    const busy = [{ startsAt: local("2027-01-04", "09:30"), endsAt: local("2027-01-04", "10:00") }];
    const slots = generateSlots([{ from: "09:00", to: "11:00" }], busy, { date: "2027-01-04", durationMinutes: 30, bufferMinutes: 0, nowMs: NOW });
    // 09:00 ok · 09:30 ocupado · 10:00 ok · 10:30 ok
    expect(slots).toEqual([local("2027-01-04", "09:00"), local("2027-01-04", "10:00"), local("2027-01-04", "10:30")]);
  });

  it("generateSlots descarta slots en el pasado", () => {
    const slots = generateSlots([{ from: "09:00", to: "10:00" }], [], { date: "2027-01-04", durationMinutes: 30, bufferMinutes: 0, nowMs: Date.parse("2027-01-04T09:15:00") });
    expect(slots).toEqual([local("2027-01-04", "09:30")]);
  });

  it("slotsForDate usa el horario del día correspondiente (vacío si no hay)", () => {
    expect(slotsForDate({ mon: [{ from: "09:00", to: "09:30" }] }, [], "2027-01-04", 30, 0, NOW)).toEqual([local("2027-01-04", "09:00")]);
    expect(slotsForDate({ mon: [{ from: "09:00", to: "09:30" }] }, [], "2027-01-05", 30, 0, NOW)).toEqual([]);
  });

  it("firstAvailableDate salta al próximo día con horario (solo lunes → arranca el lunes)", () => {
    // 2027-01-01 = viernes; solo hay horario los lunes → primer lunes = 2027-01-04.
    expect(firstAvailableDate({ mon: [{ from: "09:00", to: "10:00" }] }, 30, 0, "2027-01-01", NOW)).toBe("2027-01-04");
  });

  it("firstAvailableDate salta el hoy sin huecos futuros (todo el día pasó)", () => {
    // Lunes 2027-01-04 09-10, pero ya son las 23:00 locales → salta al próximo lunes.
    const late = Date.parse("2027-01-04T23:00:00");
    expect(firstAvailableDate({ mon: [{ from: "09:00", to: "10:00" }] }, 30, 0, "2027-01-04", late)).toBe("2027-01-11");
  });

  it("firstAvailableDate devuelve el inicio si no hay horario en el horizonte", () => {
    expect(firstAvailableDate({}, 30, 0, "2027-01-01", NOW)).toBe("2027-01-01");
  });
});
