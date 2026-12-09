import { House, Pin } from "lucide-react";
import { useI18n } from "@shared/i18n";

export type NovedadesView = "home" | "pins" | "descubrir";

// Cabecera: saludo por hora + fecha + chips que cambian la IZQUIERDA (no el render de la derecha):
// Home = tablero launchpad actual · Mis Novedades = fijadas · Descubrir = catálogo por venir.
export function NovedadesPanelHeader({ view, onView }: { view: NovedadesView; onView: (v: NovedadesView) => void }) {
  const { t, locale } = useI18n();
  const now = new Date();
  const date = now.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  const greet = now.getHours() < 12 ? "nvGoodMorning" : now.getHours() < 19 ? "nvGoodAfternoon" : "nvGoodEvening";
  const cls = (on: boolean) => `flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`;
  return (
    <div className="shrink-0 border-b border-border px-3 py-2">
      <p className="truncate font-display text-base font-bold text-foreground">{t(greet)}</p>
      <p className="truncate text-xs capitalize text-muted-foreground">{date}</p>
      <div className="mt-2 flex gap-1">
        <button type="button" onClick={() => onView("home")} className={cls(view === "home")}><House className="h-4 w-4" />{t("nvHome")}</button>
        <button type="button" onClick={() => onView("pins")} className={cls(view === "pins")}><Pin className="h-4 w-4" />{t("nvMyNews")}</button>
        <button type="button" onClick={() => onView("descubrir")} className={cls(view === "descubrir")}>{t("nvTabDiscover")}</button>
      </div>
    </div>
  );
}
