import { useState } from "react";
import { Save, Sparkles } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import type { PracticeSession } from "@web-agent/domain/web-agent-practice.types";
import { PracticeSavedRows } from "@web-agent/presentation/PracticeSavedRows";

type Props = {
  items: PracticeSession[]; error: string | null; canAct: boolean; busy: boolean;
  onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
  onSave: () => void; onDistill: () => void;
};

const PAGE = 6;
const BTN = "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold disabled:opacity-50";

// Columna izquierda: hilos paginados (6/pág) arriba + botones Guardar/Destilar abajo. Altura del celular.
export function PracticeSidebar({ items, error, canAct, busy, onRename, onDelete, onSave, onDistill }: Props) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const slice = items.slice((page - 1) * PAGE, page * PAGE);
  return (
    <div className="flex h-[44rem] w-full max-w-[21rem] flex-col">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeSaved")}</h4>
      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <PracticeSavedRows items={slice} onRename={onRename} onDelete={onDelete} />
      </div>
      <Pagination total={items.length} page={page} pageSize={PAGE} onPageChange={setPage} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onSave} disabled={!canAct} className={`${BTN} bg-primary text-primary-foreground`}><Save className="h-4 w-4 shrink-0" /> {t("supAgentPracticeSave")}</button>
        <button type="button" onClick={onDistill} disabled={!canAct || busy} className={`${BTN} bg-foreground text-background`}><Sparkles className="h-4 w-4 shrink-0" /> {t("supAgentDistill")}</button>
      </div>
    </div>
  );
}
