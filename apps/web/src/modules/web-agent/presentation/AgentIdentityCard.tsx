import { useState } from "react";
import { UserCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { AgentIdentityForm } from "@web-agent/presentation/AgentIdentityForm";

// Identidad del Agente Web como tarjeta compacta + modal pequeño (menos ruido): el form de
// nombre y foto vive dentro del modal, no apilado en la página.
export function AgentIdentityCard({ tenantId }: { tenantId: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-xl rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
            <UserCircle className="h-5 w-5 text-muted-foreground" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-foreground">{t("supAgentIdentity")}</h3>
            <p className="text-xs text-muted-foreground">{t("supAgentSubtitle")}</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="shrink-0 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold">
          {t("supAgentEditIdentity")}
        </button>
      </div>
      {open && (
        <CenteredModal title={t("supAgentIdentity")} icon={<UserCircle className="h-4 w-4 text-primary" />} onClose={() => setOpen(false)} closeLabel={t("close")}>
          <AgentIdentityForm tenantId={tenantId} />
        </CenteredModal>
      )}
    </div>
  );
}
