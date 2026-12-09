import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// Fecha local en formato YYYY-MM-DD (el día del usuario, no el UTC del servidor).
function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Devocional del DÍA de la persona: lee la reflexión de hoy y la guarda (upsert por tenant+user+fecha).
// tenant_id/user_id se rellenan por DEFAULT (current_tenant()/auth.uid()); RLS solo-dueño cubre el acceso.
export function useBibliaDevocional() {
  const fecha = todayLocal();
  const [reflexion, setReflexion] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const { data } = await supabase.from("biblia_devocional").select("reflexion").eq("fecha", fecha).maybeSingle();
      if (alive) { setReflexion((data as { reflexion: string } | null)?.reflexion ?? ""); setLoading(false); }
    })();
    return () => { alive = false; };
  }, [fecha]);
  const change = useCallback((v: string) => { setReflexion(v); setSaved(false); }, []);
  const save = useCallback(async () => {
    setSaving(true);
    const { error } = await supabase.from("biblia_devocional")
      .upsert({ fecha, reflexion, updated_at: new Date().toISOString() }, { onConflict: "tenant_id,user_id,fecha" });
    setSaving(false);
    setSaved(!error);
  }, [fecha, reflexion]);
  return { reflexion, setReflexion: change, save, loading, saving, saved };
}
