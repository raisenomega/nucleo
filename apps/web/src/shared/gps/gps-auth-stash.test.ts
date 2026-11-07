import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthCb } from "./gps-auth-stash";

// Frontera de IndexedDB: el get/put/delete de gps-offline se sustituye por un Map en memoria.
const h = vi.hoisted(() => ({ db: new Map<string, unknown>(), session: null as object | null }));
vi.mock("@shared/gps/gps-offline", () => ({
  idbGet: async (k: string) => h.db.get(k), idbPut: async (k: string, v: unknown) => void h.db.set(k, v),
  idbDelete: async (k: string) => void h.db.delete(k),
  putAuth: async (v: unknown) => void h.db.set("auth", v), // API de HEAD: permite reproducir el rojo contra HEAD
  bufferPoints: async () => undefined, registerGpsSync: async () => undefined, readBuffer: async () => [], clearBuffer: async () => undefined,
}));
vi.mock("@shared/lib/supabase", () => ({
  supabase: { rpc: async () => ({ error: { message: "offline" } }), auth: { getSession: async () => ({ data: { session: h.session } }) } },
}));
import { flushGpsLogs } from "./gps.repository";
const mod = () => import("./gps-auth-stash"); // dinámico: contra HEAD (sin el módulo) cada caso falla por separado

const EXP = 2_000_000_000;
const sess = (id: string, tok: string) => ({
  access_token: tok, refresh_token: "RT-secreto", provider_token: "PROV-secreto", expires_at: EXP, expires_in: 3600,
  token_type: "bearer", user: { id, email: `${id}@x.test`, aud: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "" },
});
const mirror = (id: string, tok: string) => ({ access_token: tok, expires_at: EXP, user_id: id });
const PT = { asset_id: "a", custody_log_id: "c", latitude: 1, longitude: 2, speed: null, heading: null, accuracy: null, recorded_at: "t" };

beforeEach(() => { h.db.clear(); h.session = null; });

describe("espejo de auth del SW GPS (frontera IndexedDB)", () => {
  it("el camino GPS guarda exactamente {access_token, expires_at, user_id}", async () => {
    h.session = sess("u1", "AT1");
    await flushGpsLogs([PT]);
    expect(h.db.get("auth")).toStrictEqual(mirror("u1", "AT1"));
    expect(JSON.stringify([...h.db.values()])).not.toMatch(/secreto/);
  });
  it("el camino GPS sin sesión borra la copia previa", async () => {
    h.db.set("auth", mirror("u1", "AT1"));
    await flushGpsLogs([PT]);
    expect(h.db.has("auth")).toBe(false);
  });
  it("con sesión y sin registro previo, el suscriptor no crea registro", async () => {
    await (await mod()).syncAuthStash(sess("u1", "AT1"));
    expect(h.db.has("auth")).toBe(false);
  });
  it("TOKEN_REFRESHED del mismo user_id reemplaza el registro entero (sin merge)", async () => {
    h.db.set("auth", { ...mirror("u1", "AT1"), extra: 1 });
    await (await mod()).syncAuthStash(sess("u1", "AT2"));
    expect(h.db.get("auth")).toStrictEqual(mirror("u1", "AT2"));
  });
  it("SIGNED_IN de otro user_id y la forma vieja {url,key,token} borran el registro", async () => {
    const { syncAuthStash } = await mod();
    h.db.set("auth", mirror("u1", "AT1"));
    await syncAuthStash(sess("u2", "BT1"));
    expect(h.db.has("auth")).toBe(false);
    h.db.set("auth", { url: "u", key: "k", token: "AT1" });
    await syncAuthStash(sess("u1", "AT2"));
    expect(h.db.has("auth")).toBe(false);
  });
  it("SIGNED_OUT, INITIAL_SESSION null y clearAuthStash borran el registro; un único suscriptor por cliente", async () => {
    vi.stubGlobal("indexedDB", {});
    const { installAuthStashSync } = await mod();
    const cbs: AuthCb[] = [];
    const auth = { onAuthStateChange: (cb: AuthCb) => void cbs.push(cb) };
    installAuthStashSync(auth); installAuthStashSync(auth); // StrictMode / HMR
    expect(cbs).toHaveLength(1);
    for (const ev of ["SIGNED_OUT", "INITIAL_SESSION"] as const) {
      h.db.set("auth", mirror("u1", "AT1"));
      cbs[0]?.(ev, null);
      await vi.waitFor(() => expect(h.db.has("auth")).toBe(false));
    }
    h.db.set("auth", mirror("u1", "AT1"));
    await (await mod()).clearAuthStash(); // logout explícito: el offline no emite SIGNED_OUT
    expect(h.db.has("auth")).toBe(false);
    vi.unstubAllGlobals();
  });
});
