import { useCallback, useEffect, useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import type { Result } from "@landing/domain/landing.types";
import type { ILandingAboutRepository, LandingAbout } from "@landing/domain/landing-about.types";
import { LANDING_ABOUT_EMPTY } from "@landing/domain/landing-about.types";

// Carga el contenido "Quiénes somos" del tenant + guarda (UPSERT). El repo se inyecta desde la ruta (DI).
export function useLandingAbout(repo: ILandingAboutRepository) {
  const { session } = useSession();
  const [about, setAbout] = useState<LandingAbout>(LANDING_ABOUT_EMPTY);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => { setAbout(await repo.get()); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (a: LandingAbout): Promise<Result> => {
    if (!session?.tenantId) return { ok: false, error: "no-tenant" };
    setSaving(true);
    const r = await repo.save(session.tenantId, a);
    setSaving(false);
    if (r.ok) setAbout(a);
    return r;
  }, [repo, session?.tenantId]);
  return { about, saving, save };
}
