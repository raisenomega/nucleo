import { useCallback, useEffect, useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import type { Result } from "@landing/domain/landing.types";
import type { ILandingStyleRepository, LandingStyle } from "@landing/domain/landing-style.types";
import { LANDING_STYLE_DEFAULT } from "@landing/domain/landing-style.types";

// Carga el estilo de landing del tenant + guarda (UPSERT). El repo se inyecta desde la ruta (DI).
export function useLandingStyle(repo: ILandingStyleRepository) {
  const { session } = useSession();
  const [style, setStyle] = useState<LandingStyle>(LANDING_STYLE_DEFAULT);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => { setStyle(await repo.get()); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (s: LandingStyle): Promise<Result> => {
    if (!session?.tenantId) return { ok: false, error: "no-tenant" };
    setSaving(true);
    const r = await repo.set(session.tenantId, s);
    setSaving(false);
    if (r.ok) setStyle(s);
    return r;
  }, [repo, session?.tenantId]);
  return { style, saving, save };
}
