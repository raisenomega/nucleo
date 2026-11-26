import { useCallback, useEffect, useState } from "react";
import { useSession } from "@shared/providers/SessionProvider";
import type { ILegalPagesRepository, LegalPage, LegalPageInput, Result } from "@landing/domain/legal-page.types";

// Lista + CRUD de términos legales adicionales del tenant. Repo inyectado (DI). Recarga tras cada cambio.
export function useLegalPages(repo: ILegalPagesRepository) {
  const { session } = useSession();
  const [pages, setPages] = useState<LegalPage[] | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { setPages(await repo.list()); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const run = useCallback(async (fn: () => Promise<Result>): Promise<Result> => {
    setBusy(true); const r = await fn(); setBusy(false); if (r.ok) await load(); return r;
  }, [load]);
  const create = (p: LegalPageInput) => run(() => (session?.tenantId ? repo.create(session.tenantId, p) : Promise.resolve({ ok: false, error: "no-tenant" } as Result)));
  const update = (id: string, p: LegalPageInput) => run(() => repo.update(id, p));
  const remove = (id: string) => run(() => repo.remove(id));
  return { pages, busy, create, update, remove };
}
