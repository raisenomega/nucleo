import { useCallback, useEffect, useState } from "react";
import type { FormLine, FormLineInput, FormLinesRepo } from "@documents/domain/official-form-line.types";

// FF-11a.1b · Carga/edita la estructura (líneas) global de una forma. Escrituras vía RPC admin (super-admin).
export function useFormLines(repo: FormLinesRepo, formCode: string) {
  const [lines, setLines] = useState<FormLine[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); setLines(await repo.listByForm(formCode)); setLoading(false); }, [repo, formCode]);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (l: FormLineInput) => { await repo.upsert(l); await load(); }, [repo, load]);
  const remove = useCallback(async (id: string) => { await repo.remove(id); await load(); }, [repo, load]);
  const bulk = useCallback(async (revision: string, fiscalYear: number, rows: unknown[]) => {
    const n = await repo.bulkUpsert(formCode, revision, fiscalYear, rows); await load(); return n;
  }, [repo, formCode, load]);
  return { lines, loading, save, remove, bulk };
}
