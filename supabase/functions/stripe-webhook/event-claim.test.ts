import { describe, expect, it } from "vitest";
import { LEASE_MS, handleOnce } from "./event-claim.ts";
import { fakeDb } from "./event-claim.fake.ts";

const row = { id: "evt_1", tenant_id: "t1", stripe_event_id: "evt_1", event_type: "invoice.payment_succeeded", payload: {} };
// Entregas con reloj y token controlados: cuenta las veces que corre el proceso y las trazas emitidas.
function setup() {
  const f = fakeDb(), seen: string[] = [];
  let ms = Date.UTC(2026, 10, 8), n = 0, runs = 0;
  const go = (work: () => Promise<string | null> = async () => null) =>
    handleOnce(f.db, row, async () => { runs++; return work(); }, async (what) => { seen.push(what); },
      { now: () => ms, token: () => `tok${++n}` });
  return { ...f, seen, go, runs: () => runs, later: () => { ms += LEASE_MS + 1; } };
}
const status = async (p: Promise<{ status: number }>) => (await p).status;

describe("handleOnce: claim con dueno y caducidad por evento de Stripe", () => {
  it("dos entregas concurrentes del mismo evento: el proceso corre una vez y la otra sale en vuelo (409)", async () => {
    const s = setup();
    let open: () => void = () => {};
    const gate = new Promise<void>((ok) => { open = () => ok(); });
    const held = async () => { await gate; return null; };
    const both = Promise.all([s.go(held), s.go(held)]);
    await new Promise((ok) => setTimeout(ok, 20)); // la otra entrega decide mientras el ganador procesa
    open();
    const statuses = (await both).map((r) => r.status).sort();
    expect(s.runs()).toBe(1);
    expect(statuses).toEqual([200, 409]);
  });
  it("un fallo libera el claim y responde lo de hoy (500); el reintento reprocesa y luego sale duplicado", async () => {
    const s = setup();
    expect(await s.go(async () => "rpc caida")).toEqual({ status: 500, body: "Processing failed" });
    expect(s.rows.get("evt_1")?.processing_error).toBe("rpc caida");
    expect(await s.go()).toEqual({ status: 200, body: "OK" });
    expect([await s.go(), s.runs()]).toEqual([{ status: 200, body: "Already processed" }, 2]);
  });
  it("si la liberacion cae con la misma caida que tumbo el proceso, el claim caduca y un reintento lo procesa", async () => {
    const s = setup();
    const outage = async () => { s.faults.update = "error"; return "rpc caida"; };
    expect(await s.go(outage)).toEqual({ status: 500, body: "Processing failed" });
    delete s.faults.update;
    expect(await status(s.go())).toBe(409); // dentro del lease sigue en vuelo, ahora con traza
    s.later();
    expect([await status(s.go()), s.runs()]).toEqual([200, 2]);
    expect(s.seen).toEqual(["release_failed", "processing_failed", "in_flight"]);
  });
  it("si el INSERT se confirma y se pierde la respuesta, el token lo reconoce; si ni eso, el claim caduca", async () => {
    const s = setup(), t = setup();
    s.faults.insert = "lost";
    expect([await status(s.go()), s.runs()]).toEqual([200, 1]); // procesa sin esperar
    Object.assign(t.faults, { insert: "lost", select: "error" });
    expect(await t.go()).toEqual({ status: 500, body: "Event log failed" });
    t.faults.insert = t.faults.select = undefined;
    expect(await status(t.go())).toBe(409);
    t.later();
    expect([await status(t.go()), t.runs()]).toEqual([200, 1]);
  });
  it("una fila de antes de este claim se adopta con 409 sin procesar, por si su invocacion sigue viva", async () => {
    const s = setup();
    s.rows.set("evt_1", { ...row, processed: false, processing_error: null });
    expect([await status(s.go()), s.runs()]).toEqual([409, 0]);
    s.later();
    expect([await status(s.go()), s.runs()]).toEqual([200, 1]);
  });
  it("con error de BD no se procesa (500, nada de fail-open); una respuesta perdida del claim se reconoce", async () => {
    const a = setup(), b = setup();
    a.faults.insert = "error";
    expect(await a.go()).toEqual({ status: 500, body: "Event log failed" });
    b.rows.set("evt_1", { ...row, processed: false, processing_error: "rpc caida" });
    b.faults.update = "error";
    expect(await b.go()).toEqual({ status: 500, body: "Event claim failed" });
    b.faults.update = "lost";
    expect([await status(b.go()), a.runs(), b.runs()]).toEqual([200, 0, 1]);
  });
});
