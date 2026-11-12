import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

type Row = { created_at: string; user_name: string | null; entity_type: string | null; reason: string | null; purpose: string | null };

// Bitácora de accesos a Contabilidad (CEO+). Lee get_accounting_audit: quién / cuándo / razón / propósito.
export function AccountingAuditTab() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void supabase.rpc("get_accounting_audit", { p_limit: 200 }).then(({ data }) => {
      setRows((data as Row[] | null) ?? []); setLoading(false);
    });
  }, []);
  const td = "px-3 py-2 align-top";
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">Bitácora de Contabilidad</h2>
        <p className="text-xs text-muted-foreground">Registro de accesos: quién, cuándo, razón y propósito declarado.</p>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : rows.length === 0 ? <p className="text-sm text-muted-foreground">Aún no hay accesos registrados.</p>
        : <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
              <th className={`${td} text-left`}>Cuándo</th><th className={`${td} text-left`}>Quién</th>
              <th className={`${td} text-left`}>Sección</th>
              <th className={`${td} text-left`}>Razón</th><th className={`${td} text-left`}>Propósito</th></tr></thead>
            <tbody>{rows.map((r, i) => (
              <tr key={i} className="border-t border-border">
                <td className={`${td} whitespace-nowrap text-muted-foreground`}>{r.created_at.slice(0, 16).replace("T", " ")}</td>
                <td className={`${td} font-semibold text-foreground`}>{r.user_name ?? "—"}</td>
                <td className={`${td} text-foreground`}>{!r.entity_type || r.entity_type === "accounting" ? "Contabilidad" : r.entity_type}</td>
                <td className={td}>{r.reason ?? "—"}</td>
                <td className={td}>{r.purpose ?? "—"}</td>
              </tr>))}
            </tbody></table></div>}
    </div>
  );
}
