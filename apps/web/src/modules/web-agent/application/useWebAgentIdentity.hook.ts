import { useCallback, useEffect, useState } from "react";
import { uploadBrandAsset } from "@shared/lib/upload-brand-asset";
import type { IWebAgentRepository, WebAgentIdentity } from "@web-agent/domain/web-agent.types";

const EMPTY: WebAgentIdentity = { displayName: "", avatarPath: null, avatarUrl: null };
type UT = (k: "fileFormatUnsupported" | "fileTooLarge") => string;

// Carga/guarda la identidad del Agente Web. Tolera tabla ausente (pre-migración) → vacío.
export function useWebAgentIdentity(repo: IWebAgentRepository, tenantId: string) {
  const [identity, setIdentity] = useState<WebAgentIdentity>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => { repo.getIdentity().then(setIdentity).catch(() => setIdentity(EMPTY)); }, [repo]);
  useEffect(() => { load(); }, [load]);
  const save = async (displayName: string, file: File | null, t?: UT): Promise<boolean> => {
    setBusy(true); setError(null);
    try {
      let path = identity.avatarPath;
      if (file) {
        const r = await uploadBrandAsset(tenantId, "agent", file, t);
        if (!r.ok) { setError(r.error); setBusy(false); return false; }
        path = r.path;
      }
      await repo.saveIdentity(displayName, path);
      load(); setBusy(false); return true;
    } catch (e) { setError((e as Error).message); setBusy(false); return false; }
  };
  return { identity, busy, error, save, reload: load };
}
