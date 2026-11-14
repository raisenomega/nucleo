// Backlog de auto-mejora de los agentes (vista dueño/superadmin). Puros.
export type BacklogStatus = "open" | "in_progress" | "resolved" | "dismissed";

export interface BacklogItem {
  readonly id: string;
  readonly agentCode: string;
  readonly category: string;   // bug | gap | anomaly | data_quality | tool_missing | performance | other
  readonly severity: string;   // low | medium | high
  readonly scope: string;      // tenant | platform
  readonly title: string;
  readonly precedent: string | null;
  readonly location: string | null;
  readonly proposedFix: string | null;
  readonly status: BacklogStatus;
  readonly source: string;     // agent | manual
  readonly seenCount: number;
  readonly updatedAt: string;
}

export interface BacklogInput {
  agentCode: string; title: string; category?: string; severity?: string;
  precedent?: string; location?: string; proposedFix?: string; scope?: string;
}

export interface AgentBacklogRepo {
  list(status?: string): Promise<BacklogItem[]>;
  add(i: BacklogInput): Promise<void>;
  setStatus(id: string, status: BacklogStatus): Promise<void>;
}
