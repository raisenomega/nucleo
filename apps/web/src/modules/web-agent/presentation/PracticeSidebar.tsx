import { useState } from "react";
import { Save, Sparkles } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import type { PracticeSession } from "@web-agent/domain/web-agent-practice.types";
import { PracticeSavedRows } from "@web-agent/presentation/PracticeSavedRows";

type Props = {
  items: PracticeSession[]; busy: boolean; canAct: boolean; error: string | null;
  onSave: () => void; onDistill: () => void; onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
};

const PAGE = 6;

// Columna izquierda: hilos guardados paginados (6/pág) con badge + los botones debajo. Todo en una pantalla.
export function PracticeSidebar({ items, busy, canAct, error, onSave, onDistill, onRename, onDelete }: Props) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const slice = items.slice((page - 1) * PAGE, page * PAGE);
  return (
    <div className="flex h-[34rem] w-full max-w-[20rem] flex-col">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeSaved")}</h4>
      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <PracticeSavedRows items={slice} onRename={onRename} onDelete={onDelete} />
      </div>
      <Pagination total={items.length} page={page} pageSize={PAGE} onPageChange={setPage} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onSave} disabled={!canAct} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50">
          <Save className="h-4 w-4" /> {t("supAgentPracticeSave")}
        </button>
        <button type="button" onClick={onDistill} disabled={!canAct || busy} className="flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-xs font-bold text-background disabled:opacity-50">
          <Sparkles className="h-4 w-4" /> {t("supAgentDistill")}
        </button>
      </div>
    </div>
  );
}
