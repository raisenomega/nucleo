// Puerto del proveedor de IA (adapter pattern). domain/ NO toca SDK ni red:
// define SOLO el contrato. La red vive en infrastructure/anthropic.adapter.ts.
// Fuente: docs-nucleo/AGENTES-NUCLEO-FUENTE-VERDAD.md · Rebanada 2.

export type AiRole = "system" | "user" | "assistant";

export interface AiMessage {
  readonly role: AiRole;
  readonly content: string;
}

export interface AiRequest {
  readonly system: string;
  readonly messages: readonly AiMessage[];
  readonly maxTokens?: number;
}

export interface AiReply {
  readonly text: string;
  readonly model: string;
}

// Result<T,E> del borde: nunca se lanza una excepción de control.
export type AiResult = { ok: true; value: AiReply } | { ok: false; error: string };

export interface AiProvider {
  // Devuelve AiResult (ok | error); jamás throw. Una sola responsabilidad: completar.
  complete(req: AiRequest): Promise<AiResult>;
}
