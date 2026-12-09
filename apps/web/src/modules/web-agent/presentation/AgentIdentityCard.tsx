import { useState } from "react";
import { UserCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useWebAgentIdentity } from "@web-agent/application/useWebAgentIdentity.hook";
import { supabaseWebAgentRepository } from "@web-agent/infrastructure/supabase-web-agent.repository";
import { AgentIdentityForm } from "@web-agent/presentation/AgentIdentityForm";

// Identidad del Agente Web: avatar + nombre SIEMPRE visibles una vez registrados; el form
// (nombre + foto) vive en un modal pequeño. Al cerrar, recarga para reflejar lo guardado.
export function AgentIdentityCard({ tenantId }: { tenantId: string }) {
  const { t } = useI18n();
  const m = useWebAgentIdentity(supabaseWebAgentRepository, tenantId);
  const [open, setOpen] = useState(false);
  const name = m.identity.displayName;
  return (
    <div className="max-w-xl rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {m.identity.avatarUrl
            ? <img src={m.identity.avatarUrl} alt={name} className="h-14 w-14 shrink-0 rounded-full object-cover" />
            : <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary"><UserCircle className="h-7 w-7 text-muted-foreground" /></span>}
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-foreground">{name || t("supAgentIdentity")}</h3>
            <p className="truncate text-xs text-muted-foreground">{t("supAgentSubtitle")}</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="shrink-0 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold">
          {t("supAgentEditIdentity")}
        </button>
      </div>
      {open && (
        <CenteredModal title={t("supAgentIdentity")} icon={<UserCircle className="h-4 w-4 text-primary" />} onClose={() => { setOpen(false); m.reload(); }} closeLabel={t("close")}>
          <AgentIdentityForm tenantId={tenantId} />
        </CenteredModal>
      )}
    </div>
  );
}
