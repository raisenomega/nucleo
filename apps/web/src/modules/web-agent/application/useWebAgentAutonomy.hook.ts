import { useCallback, useEffect, useState } from "react";
import type { AutonomyChannel, AutonomyMode, IWebAgentRepository, WebAgentAutonomy } from "@web-agent/domain/web-agent.types";

const EMPTY: WebAgentAutonomy = { mode: "supervised", channels: [] };

// Carga/guarda el modo de autonomía del Agente Web (G.1). Tolera tabla/columnas ausentes → supervisado.
export function useWebAgentAutonomy(repo: IWebAgentRepository) {
  const [autonomy, setAutonomy] = useState<WebAgentAutonomy>(EMPTY);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { repo.getAutonomy().then(setAutonomy).catch(() => setAutonomy(EMPTY)); }, [repo]);
  useEffect(() => { load(); }, [load]);
  const save = async (mode: AutonomyMode, channels: AutonomyChannel[]): Promise<boolean> => {
    setBusy(true);
    try { await repo.saveAutonomy(mode, channels); setAutonomy({ mode, channels: mode === "supervised" ? [] : channels }); return true; }
    catch { return false; } finally { setBusy(false); }
  };
  return { autonomy, busy, save };
}
