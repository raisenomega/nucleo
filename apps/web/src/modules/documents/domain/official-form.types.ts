// Gestión · Catálogo de formularios oficiales (biblioteca curada PR/USA/…).
export type OfficialForm = {
  id: string; jurisdiction: string; category: string; code: string | null;
  name: string; authority: string | null; frequency: string | null;
  sourceUrl: string | null; description: string | null; fillable: boolean; active: boolean;
};

export type OfficialFormInput = {
  id?: string; jurisdiction: string; category: string; code: string | null;
  name: string; authority: string | null; frequency: string | null;
  sourceUrl: string | null; description: string | null; fillable: boolean; active: boolean;
};

export type OfficialFormsRepo = {
  list(): Promise<OfficialForm[]>;
  upsert(form: OfficialFormInput): Promise<void>;
  remove(id: string): Promise<void>;
};
