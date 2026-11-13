import { useCallback, useEffect, useState } from "react";
import type { OfficialForm, OfficialFormInput, OfficialFormsRepo } from "@documents/domain/official-form.types";

export function useOfficialForms(repo: OfficialFormsRepo) {
  const [list, setList] = useState<OfficialForm[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); setList(await repo.list()); setLoading(false); }, [repo]);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (f: OfficialFormInput) => { await repo.upsert(f); await load(); }, [repo, load]);
  const remove = useCallback(async (id: string) => { await repo.remove(id); await load(); }, [repo, load]);
  return { list, loading, save, remove };
}
