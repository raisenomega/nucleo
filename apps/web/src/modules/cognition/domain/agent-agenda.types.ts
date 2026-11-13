// Nota/recordatorio que un agente dejó en la agenda del dueño. domain/ puro.
export interface AgendaNote {
  readonly id: string;
  readonly agentCode: string;
  readonly dueDate: string;
  readonly dueTime: string | null;
  readonly title: string;
  readonly detail: string | null;
  readonly category: string | null;
  readonly source: string; // agent | cron
}

export interface AgentAgendaRepo {
  list(): Promise<AgendaNote[]>;
}
