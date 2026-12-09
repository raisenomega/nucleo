export type KnowledgeKind = "instruction" | "photo" | "doc" | "link";

export type KnowledgeItem = {
  id: string;
  kind: KnowledgeKind;
  title: string | null;
  content: string | null;
  active: boolean;
};

export type InstructionInput = { title: string | null; content: string };

export interface IWebAgentKnowledgeRepository {
  list(kind: KnowledgeKind): Promise<KnowledgeItem[]>;
  create(kind: KnowledgeKind, input: InstructionInput): Promise<void>;
  update(id: string, input: InstructionInput): Promise<void>;
  setActive(id: string, active: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}
