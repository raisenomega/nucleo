import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyAppointments, saveAppointment, deleteAppointment } from "@shared/directorio/directorio-appointments";

const base = {
  serviceId: null, title: "Consulta", clientName: "Ana", clientPhone: "", clientEmail: "",
  startsAt: "2027-01-02T14:00:00.000Z", endsAt: "2027-01-02T14:30:00.000Z", status: "agendada" as const, notes: "", meetingLink: "",
};

describe("directorio-appointments: citas del pro", () => {
  it("listMyAppointments mapea filas (servicio nulo, estado válido, bookedBy por defecto 'pro')", async () => {
    h.rpc.mockResolvedValueOnce({ data: [
      { id: "a1", title: "Cita", starts_at: "x", ends_at: "y", status: "confirmada", service_name: "Consulta" },
      { id: "a2", title: "Reserva", status: "agendada", booked_by: "client" },
    ] });
    const rows = await listMyAppointments();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_my_appointments");
    expect(rows[0]).toMatchObject({ id: "a1", title: "Cita", status: "confirmada", serviceName: "Consulta", serviceId: null, meetingLink: "", bookedBy: "pro" });
    expect(rows[1]).toMatchObject({ id: "a2", bookedBy: "client" });
  });

  it("saveAppointment devuelve null cuando el RPC responde ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await saveAppointment(null, base)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_save_appointment", expect.objectContaining({ _id: null, _title: "Consulta", _status: "agendada", _meeting_link: "" }));
  });

  it("saveAppointment propaga el código de negocio (conflict/blocked)", async () => {
    h.rpc.mockResolvedValueOnce({ data: "conflict", error: null });
    expect(await saveAppointment("a9", base)).toBe("conflict");
  });

  it("deleteAppointment devuelve null en ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await deleteAppointment("a3")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_delete_appointment", { _id: "a3" });
  });
});
