import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useToast } from "@shared/providers/toast-context";

type Req = { id: string; name: string | null; role: string | null; status: string; note: string | null; requested_at: string };

// Panel del CEO (tab Equipo): solicitudes de restablecimiento de PIN financiero. Aprobar limpia el PIN
// del empleado (crea uno nuevo al entrar a un área financiera) y queda en bitácora. Oculto si no hay pendientes.
export function PinResetRequests() {
  const toast = useToast();
  const [rows, setRows] = useState<Req[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const load = () => void supabase.rpc("get_pin_reset_requests").then(({ data }) => setRows((data as Req[] | null) ?? []));
  useEffect(() => { load(); }, []);
  const pending = rows.filter((r) => r.status === "pending");
  if (pending.length === 0) return null;
  const resolve = async (id: string, approve: boolean) => {
    setBusy(id);
    const { error } = await supabase.rpc("resolve_pin_reset", { p_request_id: id, p_approve: approve });
    setBusy(null);
    if (error) return toast.error("No se pudo procesar la solicitud.");
    toast.success(approve ? "PIN restablecido; el empleado creará uno nuevo al entrar." : "Solicitud rechazada.");
    load();
  };
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="mb-2 font-bold text-foreground">Solicitudes de restablecimiento de PIN ({pending.length})</h3>
      <ul className="space-y-2">
        {pending.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary p-2 text-sm">
            <span className="text-foreground">
              <b>{r.name ?? "(sin nombre)"}</b>
              <span className="text-muted-foreground"> · {r.role ?? "?"} · {new Date(r.requested_at).toLocaleString()}</span>
              {r.note ? <span className="block text-xs text-muted-foreground">“{r.note}”</span> : null}
            </span>
            <span className="flex gap-2">
              <button type="button" disabled={busy === r.id} onClick={() => void resolve(r.id, true)}
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">Aprobar</button>
              <button type="button" disabled={busy === r.id} onClick={() => void resolve(r.id, false)}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold disabled:opacity-50">Rechazar</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
