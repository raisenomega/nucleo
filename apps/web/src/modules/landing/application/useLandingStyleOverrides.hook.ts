import { useCallback, useEffect, useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import type { Result } from "@landing/domain/landing.types";
import type { LandingStyle } from "@landing/domain/landing-style.types";
import type { ILandingStyleOverridesRepository, StyleOverride, StyleOverridesMap } from "@landing/domain/landing-style-overrides.types";
import { STYLE_OVERRIDES_EMPTY } from "@landing/domain/landing-style-overrides.types";

// Carga el mapa de overrides por estilo + guarda el parche de UN estilo (merge en el mapa completo → upsert).
// El repo se inyecta desde la ruta (DI), mismo patrón que useLandingAbout.
export function useLandingStyleOverrides(repo: ILandingStyleOverridesRepository) {
  const { session } = useSession();
  const [map, setMap] = useState<StyleOverridesMap>(STYLE_OVERRIDES_EMPTY);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => { setMap(await repo.get()); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const saveStyle = useCallback(async (style: LandingStyle, o: StyleOverride): Promise<Result> => {
    if (!session?.tenantId) return { ok: false, error: "no-tenant" };
    const next: StyleOverridesMap = { ...map, [style]: o };
    setSaving(true);
    const r = await repo.save(session.tenantId, next);
    setSaving(false);
    if (r.ok) setMap(next);
    return r;
  }, [repo, session?.tenantId, map]);
  return { map, saving, saveStyle };
}
