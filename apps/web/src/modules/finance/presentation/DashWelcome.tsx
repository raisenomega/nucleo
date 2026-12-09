import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";

// Saludo del dashboard: "Bienvenido {negocio}" + nombre de LA PERSONA que inició sesión + su rol.
// Fuente honesta del nombre: profiles.full_name por auth.uid() (por usuario, por tenant). Fallbacks:
// session.name (user_metadata del registro) y, si no hay ninguno, el email. El rol sale de la sesión.
export function DashWelcome({ tenantName }: { tenantName: string }) {
  const { t } = useI18n();
  const { session } = useSession();
  const [profileName, setProfileName] = useState<string | null>(null);
  useEffect(() => {
    const uid = session?.userId;
    if (!uid) return;
    let alive = true;
    void (async () => {
      const { data } = await supabase.from("profiles").select("full_name").eq("id", uid).maybeSingle();
      const n = (data as { full_name: string | null } | null)?.full_name?.trim();
      if (alive) setProfileName(n ? n : null);
    })();
    return () => { alive = false; };
  }, [session?.userId]);
  const person = profileName || session?.name || session?.email || "";
  return (
    <div>
      <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("welcome")} {tenantName}</h1>
      <p className="text-xs text-muted-foreground">{person} · {session?.role?.toUpperCase() ?? "—"}</p>
    </div>
  );
}
