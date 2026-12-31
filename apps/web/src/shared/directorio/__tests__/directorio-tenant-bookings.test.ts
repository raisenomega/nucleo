import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyBookings } from "@shared/directorio/directorio-tenant-bookings";

describe("directorio-tenant-bookings: Mis citas del tenant", () => {
  it("mapea filas (nombre del pro, servicio, estado válido, link)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [
      { id: "b1", pro_name: "Ana CPA", pro_slug: "ana-cpa", service_name: "Consulta", starts_at: "x", ends_at: "y", status: "confirmada", meeting_link: "https://meet.jit.si/nucleo-abc" },
    ] });
    const rows = await listMyBookings();
    expect(h.rpc).toHaveBeenCalledWith("my_directorio_bookings");
    expect(rows[0]).toMatchObject({ id: "b1", proName: "Ana CPA", proSlug: "ana-cpa", serviceName: "Consulta", status: "confirmada", meetingLink: "https://meet.jit.si/nucleo-abc" });
  });

  it("estado inválido cae a 'agendada' y servicio nulo", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "b2", pro_name: "Luis", status: "zzz" }] });
    const rows = await listMyBookings();
    expect(rows[0]).toMatchObject({ id: "b2", status: "agendada", serviceName: null, meetingLink: "" });
  });

  it("devuelve lista vacía si el RPC no responde filas (degrada sano sin migración)", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "not found" } });
    expect(await listMyBookings()).toEqual([]);
  });
});
