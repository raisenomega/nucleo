import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useSession } from "@shared/providers/SessionProvider";

type Row = { status: string; expires_at: string | null; is_demo_tenant: boolean };
export type TrialInfo = { trial: boolean; expired: boolean; daysLeft: number };

// Estado del trial del tenant (lee tenants directo, RLS self-select). Demo y superadmin NUNCA cuentan
// como trial (LEY wudy + plataforma). expired = trial vencido real; daysLeft para la cuenta regresiva.
export function useTrialInfo(): TrialInfo {
  const { session } = useSession();
  const [row, setRow] = useState<Row | null>(null);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!s) return; // sin sesión en el client → sin query (evita el 401)
      void supabase.from("tenants").select("status, expires_at, is_demo_tenant").maybeSingle()
        .then(({ data, error }) => setRow(error ? null : (data as Row | null)));
    });
  }, [session]);
  const sa = session?.role === "superadmin";
  if (!row || sa || row.is_demo_tenant || row.status !== "trial" || !row.expires_at) {
    return { trial: false, expired: false, daysLeft: 0 };
  }
  const msLeft = new Date(row.expires_at).getTime() - Date.now();
  return { trial: true, expired: msLeft <= 0, daysLeft: Math.ceil(msLeft / 86_400_000) };
}
