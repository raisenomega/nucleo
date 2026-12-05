import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { SUPPORT_HOST } from "@shared/support/support-host";
import { listSophiaReports, type SophiaReport } from "@shared/support/sophia-escalate";

// Fila fija (siempre primera) de Sophia en la consola super-admin: qué está reportando/fallando al equipo.
export function SophiaReportsCard() {
  const { t } = useI18n();
  const [rows, setRows] = useState<SophiaReport[]>([]);
  useEffect(() => { void listSophiaReports().then(setRows); }, []);
  const open = rows.filter((r) => r.status === "pendiente" || r.status === "en_revision");
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="flex items-center gap-2">
        <img src={SUPPORT_HOST.photo} alt={SUPPORT_HOST.name} className="h-7 w-7 shrink-0 rounded-full object-cover" />
        <span className="text-sm font-semibold text-foreground">{SUPPORT_HOST.name}</span>
        {open.length > 0 ? <span className="ml-auto rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground">{open.length}</span> : null}
      </div>
      {rows.length === 0
        ? <p className="mt-1.5 text-xs text-muted-foreground">{t("sophiaNoReports")}</p>
        : <ul className="mt-1.5 space-y-1">{rows.slice(0, 5).map((r) => (
            <li key={r.id} className="truncate text-xs text-muted-foreground">· {r.title}</li>))}</ul>}
    </div>
  );
}
