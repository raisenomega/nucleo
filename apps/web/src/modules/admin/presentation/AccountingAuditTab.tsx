import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { supabase } from "@shared/lib/supabase";

type Detail = { requester?: string } | null;
type Row = { created_at: string; user_name: string | null; action: string; entity_type: string | null; reason: string | null; purpose: string | null; detail: Detail };

const EVENT: Record<string, string> = {
  pin_reset_approved: "Reset de PIN — aprobado",
  pin_reset_denied: "Reset de PIN — rechazado",
};

// Bitácora de Contabilidad (CEO+). Lee get_accounting_audit: accesos a áreas financieras + la acción de
// aprobar/rechazar un reset de PIN (fila honesta). El pedido de reset se gestiona en el tab Equipo.
export function AccountingAuditTab() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void supabase.rpc("get_accounting_audit", { p_limit: 200 }).then(({ data }) => {
      setRows((data as Row[] | null) ?? []); setLoading(false);
    });
  }, []);
  const td = "px-3 py-2 align-top";
  const seccion = (r: Row) => EVENT[r.action] ?? (!r.entity_type || r.entity_type === "accounting" ? "Contabilidad" : r.entity_type);
  const razon = (r: Row) => EVENT[r.action] ? `Empleado: ${r.detail?.requester ?? "?"}` : (r.reason ?? "—");
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">Bitácora de Contabilidad</h2>
        <p className="text-xs text-muted-foreground">Registro de accesos y de aprobaciones/rechazos de reset de PIN: quién, cuándo, razón y propósito.</p>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : rows.length === 0 ? <p className="text-sm text-muted-foreground">Aún no hay accesos registrados.</p>
        : <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
              <th className={`${td} text-left`}>Cuándo</th><th className={`${td} text-left`}>Quién</th>
              <th className={`${td} text-left`}>Sección / Evento</th>
              <th className={`${td} text-left`}>Razón</th><th className={`${td} text-left`}>Propósito</th></tr></thead>
            <tbody>{rows.map((r, i) => (
              <tr key={i} className="border-t border-border">
                <td className={`${td} whitespace-nowrap text-muted-foreground`}>{r.created_at.slice(0, 16).replace("T", " ")}</td>
                <td className={`${td} font-semibold text-foreground`}>{r.user_name ?? "—"}</td>
                <td className={`${td} text-foreground`}>{EVENT[r.action] ? <span className="inline-flex items-center gap-1"><KeyRound className="h-3.5 w-3.5 text-muted-foreground" />{seccion(r)}</span> : seccion(r)}</td>
                <td className={td}>{razon(r)}</td>
                <td className={td}>{EVENT[r.action] ? "—" : (r.purpose ?? "—")}</td>
              </tr>))}
            </tbody></table></div>}
    </div>
  );
}
