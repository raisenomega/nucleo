import { useEffect, useRef } from "react";
import type { AgentSession } from "@cognition/domain/agent-chat.types";

const key = (code: string) => `agent.last.${code}`;

// Auto-reabrir la última sesión activa por agente (localStorage, Fase 1). Al cambiar de agente, si su
// última sesión guardada sigue existiendo, la reabre en vez de un chat en blanco; persiste el sessionId
// activo. Restaura solo cuando los datos ya cargaron para ESE agente (loadedCode === code) y una sola vez
// por agente → "+ Nuevo chat" no se pisa (deja el chat en blanco; la última guardada sigue reabrible).
export function useLastAgentSession(
  code: string,
  loadedCode: string,
  sessions: readonly AgentSession[],
  sessionId: string | null,
  setSessionId: (id: string | null) => void,
) {
  const restored = useRef("");
  useEffect(() => {
    if (code === "" || loadedCode !== code || restored.current === code) return;
    restored.current = code;
    try {
      const last = localStorage.getItem(key(code));
      if (last && sessions.some((s) => s.id === last)) setSessionId(last);
    } catch { /* storage no disponible */ }
  }, [code, loadedCode, sessions, setSessionId]);
  useEffect(() => {
    if (code === "" || !sessionId) return;
    try { localStorage.setItem(key(code), sessionId); } catch { /* cuota / modo privado */ }
  }, [code, sessionId]);
}
