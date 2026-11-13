import { useCallback } from "react";
import type { AiProvider, AiRequest, AiResult } from "@cognition/domain/ai-provider.port";

// Seam de aplicación: envuelve un AiProvider INYECTADO (el adapter lo pasa la
// presentación, nunca lo importa application/). Sin red ni SDK aquí.
// Rebanada 2: estructura lista; aún no se cablea en ninguna página.
export function useAiProvider(provider: AiProvider) {
  const complete = useCallback(
    (req: AiRequest): Promise<AiResult> => provider.complete(req),
    [provider],
  );
  return { complete };
}
