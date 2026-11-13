import type { AiProvider, AiRequest, AiResult } from "@cognition/domain/ai-provider.port";

// ÚNICO punto que habla con la API de Anthropic (vía fetch; sin SDK pesado, patrón
// HUB). Aislado: nadie lo invoca aún (Rebanada 2). La llave llega por config —
// NUNCA hardcodeada — y el modelo también (no congelar un ID viejo en código).
const API_URL = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2023-06-01";

interface AnthropicBody {
  readonly content?: ReadonlyArray<{ readonly text?: string }>;
}

export function anthropicAdapter(apiKey: string, model: string): AiProvider {
  return {
    async complete(req: AiRequest): Promise<AiResult> {
      if (!apiKey || !model) return { ok: false, error: "ai_not_configured" };
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": API_VERSION },
          body: JSON.stringify({ model, max_tokens: req.maxTokens ?? 1024, system: req.system, messages: req.messages }),
        });
        if (!res.ok) return { ok: false, error: `ai_http_${res.status}` };
        const data = (await res.json()) as AnthropicBody;
        return { ok: true, value: { text: data.content?.[0]?.text ?? "", model } };
      } catch {
        return { ok: false, error: "ai_unreachable" };
      }
    },
  };
}
