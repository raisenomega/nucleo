// Backlog de auto-mejora de los agentes (vista dueño). Puros.
export type BacklogStatus = "pendiente" | "en_revision" | "fix_sometido" | "solucionado" | "cerrado";

export interface BacklogItem {
  readonly id: string;
  readonly agentCode: string;
  readonly category: string;      // bug | gap | anomaly | data_quality | tool_missing | performance | other
  readonly severity: string;      // low | medium | high
  readonly scope: string;         // tenant | platform
  readonly title: string;
  readonly taskContext: string | null;  // qué hacía cuando lo detectó
  readonly precedent: string | null;    // qué encontró / lo que lo limitó
  readonly location: string | null;     // ubicación exacta
  readonly proposedFix: string | null;  // el fix que propone
  readonly wish: string | null;         // lo que le gustaría tener / alcanzar
  readonly status: BacklogStatus;
  readonly source: string;        // agent | manual
  readonly seenCount: number;
  readonly updatedAt: string;
}

export interface BacklogInput {
  agentCode: string; title: string; category?: string; severity?: string;
  taskContext?: string; precedent?: string; location?: string; proposedFix?: string; wish?: string; scope?: string;
}

export interface AgentBacklogRepo {
  list(status?: string): Promise<BacklogItem[]>;
  add(i: BacklogInput): Promise<void>;
  setStatus(id: string, status: BacklogStatus): Promise<void>;
}
