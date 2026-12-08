import { Sparkles } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SUPPORT_HOST } from "@shared/support/support-host";
import type { NovedadSession } from "@shared/support/novedades/novedades.sessions";

// Sidebar de Novedades (espeja el del Agent Center): Sophia FIJA arriba, como COO/CFO, + la lista de
// próximas sesiones debajo. Vacío por ahora → placeholder. Cada feature del Widget Hub entra aquí.
export function NovedadesSidebar({ open, sessions, selected, onPick }: {
  open: boolean; sessions: readonly NovedadSession[]; selected: string; onPick: (key: string) => void;
}) {
  const { t } = useI18n();
  const rowCls = (on: boolean) =>
    `flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${on ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`;
  return (
    <aside className={`no-scrollbar flex shrink-0 flex-col overflow-y-auto bg-sidebar-background transition-all duration-200 ${open ? "w-64 border-r border-border" : "w-0"}`}>
      {open && <>
        <div className="py-1">
          <button type="button" onClick={() => onPick("sophia")} title={SUPPORT_HOST.name} className={rowCls(selected === "sophia")}>
            <Sparkles className="h-5 w-5 shrink-0 text-accent" />
            <span className="flex-1 truncate">{SUPPORT_HOST.name}</span>
          </button>
        </div>
        <p className="border-y border-border px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvProximasSesiones")}</p>
        {sessions.length === 0
          ? <p className="px-3 py-3 text-xs text-muted-foreground">{t("nvEmpty")}</p>
          : sessions.map((s) => (
            <button key={s.key} type="button" onClick={() => onPick(s.key)} className={rowCls(selected === s.key)}>
              <span className="flex-1 truncate">{t(s.labelKey)}</span>
            </button>
          ))}
      </>}
    </aside>
  );
}
