import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { idbDelete, idbGet, idbPut } from "@shared/gps/gps-offline";

// Espejo MÍNIMO de la sesión para el SW (Background Sync GPS): nunca el refresh_token ni la sesión entera.
// Lo crea SOLO el camino GPS (stashAuth). Un único suscriptor de auth lo refresca (mismo user_id) o lo borra
// (sin sesión / otro user_id): la copia nunca sobrevive a su fuente. El SW solo lo usa si exp > ahora + 60 s.
export interface AuthMirror { access_token: string; expires_at: number; user_id: string }
export interface SyncCfg { url: string; key: string } // públicos (van en el bundle): el endpoint para el SW
export type StashSession = Pick<Session, "access_token" | "expires_at"> & { user: Pick<Session["user"], "id"> };
export type AuthCb = (event: AuthChangeEvent, session: StashSession | null) => void;
const AUTH = "auth", CFG = "cfg", GUARD = "__nucleoGpsAuthMirror";

const mirrorOf = (s: StashSession | null): AuthMirror | null =>
  s?.expires_at ? { access_token: s.access_token, expires_at: s.expires_at, user_id: s.user.id } : null;

// Serializa en orden de llegada: un borrado (logout) nunca queda adelantado por un put previo aún en vuelo.
let chain: Promise<void> = Promise.resolve();
const serial = (op: () => Promise<void>): Promise<void> => (chain = chain.then(op).catch(() => undefined));

// Camino GPS: put del registro entero (sin merge). Sin sesión válida → borra la copia previa.
export function stashAuth(s: StashSession | null, cfg: SyncCfg): Promise<void> {
  const m = mirrorOf(s);
  return serial(async () => {
    if (!m) return idbDelete(AUTH);
    await idbPut(CFG, cfg);
    await idbPut(AUTH, m);
  });
}

// Logout explícito (el offline no emite SIGNED_OUT). Acotado a 1 s para que un IndexedDB colgado no bloquee la
// salida; si no llega a borrar, lo recoge el INITIAL_SESSION null del siguiente arranque.
export function clearAuthStash(): Promise<void> {
  return Promise.race([serial(() => idbDelete(AUTH)), new Promise<void>((r) => setTimeout(r, 1000))]);
}

// Reconciliación con la sesión viva: refresca si existe y es del mismo user_id; la borra sin sesión o con otro
// usuario (incluida la forma vieja {url,key,token}, sin user_id). Nunca crea el registro.
export function syncAuthStash(s: StashSession | null): Promise<void> {
  const m = mirrorOf(s);
  return serial(async () => {
    const cur = await idbGet<Partial<AuthMirror>>(AUTH);
    if (!cur) return;
    if (!m || cur.user_id !== m.user_id) return idbDelete(AUTH);
    await idbPut(AUTH, m);
  });
}

// Un único suscriptor por cliente y documento (aguanta StrictMode y HMR). El callback no llama a supabase.auth
// (auth-js lo invoca con el lock tomado y espera su promesa): encola el trabajo con la sesión que recibe.
export function installAuthStashSync(auth: { onAuthStateChange(cb: AuthCb): unknown }): void {
  if (typeof indexedDB === "undefined") return; // SSR / navegador sin IndexedDB
  const g = globalThis as typeof globalThis & { [GUARD]?: WeakSet<object> };
  const seen = (g[GUARD] ??= new WeakSet<object>());
  if (seen.has(auth)) return;
  seen.add(auth);
  auth.onAuthStateChange((_event, session) => { void syncAuthStash(session); });
}
