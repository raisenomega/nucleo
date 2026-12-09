import { PanelRightClose } from "lucide-react";
import { useI18n } from "@shared/i18n";

export type NovedadesTab = "pinear" | "descubrir";
const greetKey = (h: number) => (h < 12 ? "nvGoodMorning" : h < 19 ? "nvGoodAfternoon" : "nvGoodEvening");

// Cabecera del panel estilo Windows: saludo según la hora + fecha + tabs Descubrir/Pinear (sin juegos).
export function NovedadesPanelHeader({ tab, onTab, onCollapse }: {
  tab: NovedadesTab; onTab: (t: NovedadesTab) => void; onCollapse?: () => void;
}) {
  const { t, locale } = useI18n();
  const now = new Date();
  const date = now.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  const tabCls = (on: boolean) => `rounded-full px-3 py-1 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`;
  return (
    <div className="shrink-0 border-b border-border px-3 py-2">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-foreground">{t(greetKey(now.getHours()))}</p>
          <p className="truncate text-xs capitalize text-muted-foreground">{date}</p>
        </div>
        {onCollapse && <button type="button" onClick={onCollapse} title={t("nvVerMenos")} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><PanelRightClose className="h-5 w-5" /></button>}
      </div>
      <div className="mt-2 flex gap-1">
        <button type="button" onClick={() => onTab("pinear")} className={tabCls(tab === "pinear")}>{t("nvTabPinned")}</button>
        <button type="button" onClick={() => onTab("descubrir")} className={tabCls(tab === "descubrir")}>{t("nvTabDiscover")}</button>
      </div>
    </div>
  );
}
