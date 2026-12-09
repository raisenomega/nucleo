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

export type PhotoItem = {
  id: string;
  instruction: string;
  filePath: string | null;
  signedUrl: string | null;
  active: boolean;
};

export interface IWebAgentPhotosRepository {
  list(): Promise<PhotoItem[]>;
  create(tenantId: string, file: File, instruction: string): Promise<void>;
  updateInstruction(id: string, instruction: string): Promise<void>;
  setActive(id: string, active: boolean): Promise<void>;
  remove(id: string, filePath: string | null): Promise<void>;
}

export type DocItem = {
  id: string;
  title: string;
  filePath: string | null;
  signedUrl: string | null;
  sizeBytes: number;
  active: boolean;
  hasText: boolean;
};

export interface IWebAgentDocsRepository {
  list(): Promise<DocItem[]>;
  create(tenantId: string, file: File): Promise<void>;
  setActive(id: string, active: boolean): Promise<void>;
  remove(id: string, filePath: string | null): Promise<void>;
}
