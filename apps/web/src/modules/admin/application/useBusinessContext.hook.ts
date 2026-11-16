import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { BusinessProfile } from "@admin/domain/business-context.constants";

// Perfil de contexto del negocio (tenant_profile): lee get_tenant_profile, guarda upsert_tenant_profile.
export function useBusinessContext() {
  const [profile, setProfile] = useState<BusinessProfile>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.rpc("get_tenant_profile");
    const row = (Array.isArray(data) ? data[0] : data) as BusinessProfile | null;
    setProfile(row ?? {});
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = useCallback(async (p: BusinessProfile) => {
    setSaving(true);
    const { error } = await supabase.rpc("upsert_tenant_profile", { p });
    setSaving(false);
    return !error;
  }, []);

  return { profile, loading, saving, save };
}
