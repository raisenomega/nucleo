import { ArrowRight } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { SUPPORT_HOST } from "@shared/support/support-host";
import { SophiaChat } from "@shared/support/SophiaChat";
import { useSupportDrawer } from "@shared/support/support-drawer.context";

// Columna izquierda de Novedades: Sophia FIJA (foto + rol + flecha de volver al drawer) + su chat completo.
// Fondo blanco (bg-card) como el resto del layer. Colapsable desde el header del centro (w-0 cerrada).
export function SophiaPanel({ open }: { open: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const { openDrawer } = useSupportDrawer();
  const back = () => { openDrawer(); router.history.back(); };
  return (
    <aside className={`flex shrink-0 flex-col overflow-hidden border-r border-border bg-card transition-all duration-200 ${open ? "w-80" : "w-0"}`}>
      {open && <>
        <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2">
          <img src={SUPPORT_HOST.photo} alt={SUPPORT_HOST.name} className="h-9 w-9 shrink-0 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-sm font-bold text-foreground">{SUPPORT_HOST.name}</h2>
            <p className="truncate text-xs text-muted-foreground">{t("supportHostRole")}</p>
          </div>
          <button type="button" onClick={back} title={t("nvBackDrawer")} className="flex shrink-0 flex-col items-center gap-0.5 self-stretch justify-center border-l border-border pl-2 text-muted-foreground hover:text-foreground">
            <ArrowRight className="h-4 w-4" />
            <span className="text-[10px] font-semibold">{t("nvBack")}</span>
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-3 pb-3"><SophiaChat onClose={() => {}} /></div>
      </>}
    </aside>
  );
}
