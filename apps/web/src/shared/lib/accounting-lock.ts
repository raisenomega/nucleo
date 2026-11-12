// Estado del candado de Contabilidad: desbloqueo con EXPIRACIÓN POR INACTIVIDAD (10 min). sessionStorage
// guarda el timestamp de la última actividad; se limpia en logout (acctLock). Fuera del TTL → vuelve a pedir PIN.
const KEY = "acct_unlock_at";
const TTL = 10 * 60 * 1000;

export function acctUnlocked(): boolean {
  try { const t = Number(sessionStorage.getItem(KEY)); return !!t && Date.now() - t < TTL; } catch { return false; }
}
export function acctTouch(): void {
  try { sessionStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
}
export function acctLock(): void {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
}
