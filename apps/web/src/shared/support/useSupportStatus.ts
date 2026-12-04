import { useCallback, useEffect, useState } from "react";
import { getMineSummary } from "@shared/support/support-status";

// Semaforo del boton de soporte: off (nada) · waiting (reportado, esperando) · answered (llego respuesta sin ver).
export type SupportState = "off" | "waiting" | "answered";

export function useSupportStatus() {
  const [state, setState] = useState<SupportState>("off");
  const refresh = useCallback(() => {
    void getMineSummary().then((s) =>
      setState(s.answered_unseen > 0 ? "answered" : s.waiting > 0 ? "waiting" : "off"));
  }, []);
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 45000);
    return () => clearInterval(t);
  }, [refresh]);
  return { state, refresh };
}
