import { useCallback, useEffect, useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import type { ILandingConfigRepository, LandingConfig, Result } from "@landing/domain/landing.types";

// Carga la config de landing del tenant + guarda (UPSERT). El repo se inyecta desde la ruta (DI).
export function useLandingConfig(repo: ILandingConfigRepository) {
  const { session } = useSession();
  const [config, setConfig] = useState<LandingConfig | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  // `loaded` distingue "aún cargando" de "cargado sin fila" (config=null legítimo): sin esto, un tenant sin fila
  // de landing_config dejaba los modales de Gestión del sitio congelados (nunca listos para crear su 1ra config).
  const load = useCallback(async () => { setConfig(await repo.get()); setLoaded(true); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (c: LandingConfig): Promise<Result> => {
    if (!session?.tenantId) return { ok: false, error: "no-tenant" };
    setSaving(true);
    const r = await repo.upsert(session.tenantId, c);
    setSaving(false);
    if (r.ok) await load();
    return r;
  }, [repo, session?.tenantId, load]);
  return { config, loaded, saving, save, reload: load };
}
