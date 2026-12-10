import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import type { PracticeSession } from "@web-agent/domain/web-agent-practice.types";
import { PracticeSavedRows } from "@web-agent/presentation/PracticeSavedRows";

type Props = {
  items: PracticeSession[]; error: string | null;
  onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
};

const PAGE = 6;

// Columna izquierda: hilos guardados paginados (6/pág) con badge tipo·tono. Misma altura del celular.
export function PracticeSidebar({ items, error, onRename, onDelete }: Props) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const slice = items.slice((page - 1) * PAGE, page * PAGE);
  return (
    <div className="flex h-[40rem] w-full max-w-[20rem] flex-col">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeSaved")}</h4>
      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <PracticeSavedRows items={slice} onRename={onRename} onDelete={onDelete} />
      </div>
      <Pagination total={items.length} page={page} pageSize={PAGE} onPageChange={setPage} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
