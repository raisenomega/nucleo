// Sesión de PRÁCTICA guardada (T.3). El hilo completo aterriza en una fila con fecha + editar/eliminar.
import type { Turn } from "@web-agent/domain/web-agent-tone.types";

export type PracticeSession = {
  id: string;
  toneName: string | null;
  clientType: string | null;
  title: string | null;
  transcript: Turn[];
  createdAt: string;
};

export type PracticeSessionInput = {
  toneId: string | null;
  toneName: string | null;
  clientType: string | null;
  title: string | null;
  transcript: Turn[];
};

export interface IWebAgentPracticeRepository {
  list(): Promise<PracticeSession[]>;
  save(input: PracticeSessionInput): Promise<void>;
  updateTitle(id: string, title: string): Promise<void>;
  remove(id: string): Promise<void>;
}
