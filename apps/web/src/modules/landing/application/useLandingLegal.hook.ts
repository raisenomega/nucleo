import { useCallback, useEffect, useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import type { ILegalRepository, LegalPolicies, Result } from "@landing/domain/legal.types";

// Carga las políticas legales del tenant + guarda (UPDATE). El repo se inyecta desde la ruta (DI).
export function useLandingLegal(repo: ILegalRepository) {
  const { session } = useSession();
  const [policies, setPolicies] = useState<LegalPolicies | null>(null);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => { setPolicies(await repo.get()); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (p: LegalPolicies): Promise<Result> => {
    if (!session?.tenantId) return { ok: false, error: "no-tenant" };
    setSaving(true);
    const r = await repo.save(session.tenantId, p);
    setSaving(false);
    if (r.ok) await load();
    return r;
  }, [repo, session?.tenantId, load]);
  return { policies, saving, save };
}
