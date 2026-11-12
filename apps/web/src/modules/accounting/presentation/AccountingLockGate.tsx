import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { ScreenModal } from "@shared/components/ScreenModal";
import { acctTouch } from "@shared/lib/accounting-lock";

type PinState = { has_pin?: boolean; must_change?: boolean } | null;

// Candado de Contabilidad (step-up): razón + propósito + PIN. Primer uso / sin PIN → obliga a crear el PIN
// propio (set_my_pin). Al pasar: registra el acceso (log_accounting_access) y desbloquea la sesión.
export function AccountingLockGate({ onUnlock, onCancel, entity }: { onUnlock: () => void; onCancel: () => void; entity: string }) {
  const [reason, setReason] = useState(""); const [purpose, setPurpose] = useState("");
  const [pin, setPin] = useState(""); const [np, setNp] = useState(""); const [np2, setNp2] = useState("");
  const [needNew, setNeedNew] = useState(false);
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { void supabase.rpc("my_pin_state").then(({ data }) => { if (!(data as PinState)?.has_pin) setNeedNew(true); }); }, []);
  const d = (v: string) => v.replace(/\D/g, "").slice(0, 4);
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const btn = "w-full rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-bold disabled:opacity-50";

  async function finish() {
    try { await supabase.rpc("log_accounting_access", { p_entity: entity, p_reason: reason.trim(), p_purpose: purpose.trim() }); } catch { /* no bloquear el acceso si el registro falla */ }
    acctTouch();
    onUnlock();
  }
  async function submit() {
    if (reason.trim().length < 5 || purpose.trim().length < 3) { setErr("Indica una razón (5+ caracteres) y un propósito."); return; }
    setErr(null); setBusy(true);
    if (!needNew) {
      const { data: ok } = await supabase.rpc("verify_my_pin", { pin });
      if (ok !== true) { setBusy(false); setErr("PIN incorrecto."); return; }
      const { data: st } = await supabase.rpc("my_pin_state");
      if ((st as PinState)?.must_change) { setBusy(false); setNeedNew(true); setErr("Primer uso: crea tu PIN personal."); return; }
      setBusy(false); void finish(); return;
    }
    if (!/^\d{4}$/.test(np) || np !== np2) { setBusy(false); setErr("PIN de 4 dígitos; deben coincidir."); return; }
    await supabase.rpc("set_my_pin", { new_pin: np }); setBusy(false); void finish();
  }
  return (
    <ScreenModal onClose={onCancel}>
      <div className="space-y-3 p-5">
        <h2 className="font-display text-lg font-bold text-foreground">Acceso a Contabilidad</h2>
        <p className="text-xs text-muted-foreground">Para proteger los números, registra tu acceso: razón, propósito y PIN.</p>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Razón del acceso" rows={2} className={fld} />
        <textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Propósito declarado" rows={2} className={fld} />
        {!needNew
          ? <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(d(e.target.value))} placeholder="PIN (4 dígitos)" className={fld} />
          : <>
              <input type="password" inputMode="numeric" value={np} onChange={(e) => setNp(d(e.target.value))} placeholder="Crea tu PIN (4 dígitos)" className={fld} />
              <input type="password" inputMode="numeric" value={np2} onChange={(e) => setNp2(d(e.target.value))} placeholder="Repite el PIN" className={fld} />
            </>}
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button type="button" disabled={busy} onClick={() => void submit()} className={btn}>{busy ? "Procesando…" : needNew ? "Crear PIN y entrar" : "Entrar"}</button>
      </div>
    </ScreenModal>
  );
}
