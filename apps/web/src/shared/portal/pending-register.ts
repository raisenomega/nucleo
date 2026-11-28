// Intención de registro (nombre/teléfono) guardada entre signUp y primer login, por si hay confirmación de email.
// Caducidad 24h: no dejamos PII (nombre/teléfono) indefinidamente en localStorage si el alta no se completa.
const KEY = "portal_pending_register";
const TTL_MS = 24 * 60 * 60 * 1000; // 24h
export interface PendingReg { tenantId: string; name: string; phone: string }

export function setPending(p: PendingReg): void {
  try { localStorage.setItem(KEY, JSON.stringify({ ...p, _ts: Date.now() })); } catch { /* storage bloqueado */ }
}
export function getPending(): PendingReg | null {
  try {
    const v = localStorage.getItem(KEY); if (!v) return null;
    const o = JSON.parse(v) as PendingReg & { _ts?: number };
    if (!o._ts || Date.now() - o._ts > TTL_MS) { localStorage.removeItem(KEY); return null; }
    return { tenantId: o.tenantId, name: o.name, phone: o.phone };
  } catch { return null; }
}
export function clearPending(): void {
  try { localStorage.removeItem(KEY); } catch { /* storage bloqueado */ }
}
