import { useI18n } from "@shared/i18n";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";

// Barra de contexto (derecha): qué mira el agente, cola de aprobaciones (human-in-the-loop) y A2A.
// Placeholder por ahora; se llena cuando el agente consulta datos y propone acciones (R8+).
export function AgentContextBar({ open }: { agent: CatalogAgent; open: boolean }) {
  const { t } = useI18n();
  return (
    <aside className={`no-scrollbar shrink-0 overflow-y-auto border-l border-border bg-sidebar-background transition-all duration-200 ${open ? "w-72" : "w-0"}`}>
      {open && (
        <div className="space-y-4 p-4 text-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("agCtxContext")}</p>
            <p className="mt-1 text-muted-foreground">{t("agCtxContextHint")}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("agCtxApprovals")}</p>
            <p className="mt-1 text-muted-foreground">{t("agCtxApprovalsHint")}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("agCtxA2A")}</p>
            <p className="mt-1 text-muted-foreground">—</p>
          </div>
        </div>
      )}
    </aside>
  );
}
