import { useCallback, useEffect, useState } from "react";
import type { IWebAgentSkillsRepository, WebAgentSkills } from "@web-agent/domain/web-agent-skills.types";

const DEFAULT: WebAgentSkills = { vision: true, quote: true, cap: 20 };

// Carga/guarda las Habilidades del Agente Web. Repo inyectado (DDD). Tolera ausencia → ON / tope 20.
export function useWebAgentSkills(repo: IWebAgentSkillsRepository) {
  const [skills, setSkills] = useState<WebAgentSkills>(DEFAULT);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { repo.get().then(setSkills).catch(() => setSkills(DEFAULT)); }, [repo]);
  useEffect(() => { load(); }, [load]);
  const save = async (next: WebAgentSkills): Promise<boolean> => {
    setBusy(true);
    try { await repo.save(next.vision, next.quote); setSkills(next); return true; }
    catch { return false; } finally { setBusy(false); }
  };
  const saveCap = async (cap: number): Promise<boolean> => {
    setBusy(true);
    try { await repo.saveCap(cap); setSkills((s) => ({ ...s, cap })); return true; }
    catch { return false; } finally { setBusy(false); }
  };
  return { skills, busy, save, saveCap };
}
