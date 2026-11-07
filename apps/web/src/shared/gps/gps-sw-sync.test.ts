import { describe, expect, it, vi } from "vitest";
import swSrc from "../../../sw-src/service-worker.template.js?raw";

// Ejecuta el SW REAL (estático, apps/web/sw-src) contra un IndexedDB en memoria y un fetch falso: el lector
// del espejo de auth no se fía (solo exp > ahora + 60 s), nunca refresca y ante un 401 no reintenta.
type Req = { result?: unknown; onsuccess?: () => void; onerror?: () => void; onupgradeneeded?: () => void };
function fakeIdb(db: Map<string, unknown>) {
  const req = (run: () => unknown): Req => {
    const r: Req = {};
    setTimeout(() => { r.result = run(); r.onsuccess?.(); });
    return r;
  };
  const store = {
    get: (k: string) => req(() => db.get(k)),
    put: (v: unknown, k: string) => req(() => void db.set(k, v)),
    delete: (k: string) => req(() => void db.delete(k)),
  };
  return { open: () => req(() => ({ transaction: () => ({ objectStore: () => store }) })) };
}
type SyncEvent = { tag: string; waitUntil: (p: Promise<void>) => void };
function runSync(db: Map<string, unknown>, status: number) {
  const handlers: Record<string, (e: SyncEvent) => void> = {};
  const self = { addEventListener: (t: string, fn: (e: SyncEvent) => void) => { handlers[t] = fn; } };
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => ({ ok: status >= 200 && status < 300, status }));
  (new Function("self", "indexedDB", "fetch", swSrc) as (s: object, i: object, f: object) => void)(self, fakeIdb(db), fetch);
  let done: Promise<void> = Promise.resolve();
  handlers.sync?.({ tag: "gps-sync", waitUntil: (p) => { done = p; } });
  return { done, fetch };
}
const now = () => Math.floor(Date.now() / 1000);
const PTS = [{ asset_id: "a" }];
const CFG = { url: "https://sb.test", key: "anon" };
const seed = (auth: object) => new Map<string, unknown>([["all", PTS], ["auth", auth], ["cfg", CFG]]);
const fresh = { access_token: "AT", expires_at: now() + 3600, user_id: "u1" };

describe("SW GPS: lector del espejo de auth", () => {
  it("token con exp ≤ ahora + 60 s: no envía, conserva los puntos y borra la copia", async () => {
    const db = seed({ ...fresh, expires_at: now() + 30 });
    const { done, fetch } = runSync(db, 200);
    await done;
    expect(fetch).not.toHaveBeenCalled();
    expect([db.get("all"), db.has("auth")]).toStrictEqual([PTS, false]);
  });
  it("forma vieja {url,key,token} (sin exp): no envía y la borra", async () => {
    const db = seed({ url: CFG.url, key: CFG.key, token: "AT" });
    const { done, fetch } = runSync(db, 200);
    await done;
    expect(fetch).not.toHaveBeenCalled();
    expect([db.get("all"), db.has("auth")]).toStrictEqual([PTS, false]);
  });
  it("token válido: Bearer access_token contra cfg.url y vacía la cola en 2xx", async () => {
    const db = seed(fresh);
    const { done, fetch } = runSync(db, 200);
    await done;
    expect(fetch).toHaveBeenCalledWith(`${CFG.url}/rest/v1/rpc/batch_insert_gps_logs`, expect.objectContaining({
      headers: expect.objectContaining({ apikey: "anon", Authorization: "Bearer AT" }) }));
    expect(db.has("all")).toBe(false);
  });
  it("401: no reintenta (resuelve), conserva los puntos y borra la copia", async () => {
    const db = seed(fresh);
    const { done } = runSync(db, 401);
    await expect(done).resolves.toBeUndefined();
    expect([db.get("all"), db.has("auth")]).toStrictEqual([PTS, false]);
  });
  it("5xx/red: lanza para que el navegador reintente y conserva cola y copia", async () => {
    const db = seed(fresh);
    const { done } = runSync(db, 503);
    await expect(done).rejects.toThrow("gps sync retry");
    expect([db.get("all"), db.has("auth")]).toStrictEqual([PTS, true]);
  });
});
