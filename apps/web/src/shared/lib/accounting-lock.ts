// Candado de las áreas financieras sensibles (Contabilidad, CxC, Conciliación, Nómina): UN solo desbloqueo con
// TOPE ABSOLUTO de 10 min (desde que se ingresa el PIN; NO se renueva por actividad) cubre todas. sessionStorage
// guarda el timestamp del desbloqueo y la sesión: razón/propósito declarados + las secciones ya registradas en
// bitácora (para no duplicar). Se limpia en logout (acctLock). Vencido el tope → pide PIN de nuevo, y esa nueva
// entrada vuelve a quedar en bitácora (mide cuánto/cuántas veces entra el empleado, no "desbloquea y listo").
const KEY = "acct_unlock_at";
const SKEY = "acct_session";
const TTL = 10 * 60 * 1000;
type Sess = { reason: string; purpose: string; logged: string[] };

export function acctUnlocked(): boolean {
  try { const t = Number(sessionStorage.getItem(KEY)); return !!t && Date.now() - t < TTL; } catch { return false; }
}
export function acctTouch(): void {
  try { sessionStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
}
export function acctLock(): void {
  try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(SKEY); } catch { /* ignore */ }
}
// Abre la sesión de acceso: fija razón/propósito, resetea las secciones logueadas y marca el inicio del tope de 10 min.
export function acctSetSession(reason: string, purpose: string): void {
  try { sessionStorage.setItem(SKEY, JSON.stringify({ reason, purpose, logged: [] } satisfies Sess)); acctTouch(); } catch { /* ignore */ }
}
function readSession(): Sess | null {
  try { return acctUnlocked() ? (JSON.parse(sessionStorage.getItem(SKEY) ?? "null") as Sess | null) : null; } catch { return null; }
}
export function acctSession(): { reason: string; purpose: string } | null {
  const s = readSession(); return s ? { reason: s.reason, purpose: s.purpose } : null;
}
export function acctAlreadyLogged(section: string): boolean {
  return readSession()?.logged.includes(section) ?? false;
}
export function acctMarkLogged(section: string): void {
  try {
    const s = readSession(); if (!s || s.logged.includes(section)) return;
    s.logged.push(section); sessionStorage.setItem(SKEY, JSON.stringify(s));
  } catch { /* ignore */ }
}
