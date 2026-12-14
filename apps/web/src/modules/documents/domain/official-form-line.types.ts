// FF-11a.1b · Gestión · Estructura (líneas) de un formulario oficial. Global (tenant_id NULL) → sirve a todos.
export type FormLine = {
  id: string; formCode: string; revision: string; fiscalYear: number;
  parte: string; block: string | null; lineNo: string; label: string;
  requiresAup: boolean; requiresInformativa: boolean; kind: string | null; sort: number;
};
export type FormLineInput = Omit<FormLine, "id"> & { id?: string };

export type FormLinesRepo = {
  listByForm(formCode: string): Promise<FormLine[]>;
  upsert(line: FormLineInput): Promise<void>;
  remove(id: string): Promise<void>;
  bulkUpsert(formCode: string, revision: string, fiscalYear: number, lines: unknown[]): Promise<number>;
};
