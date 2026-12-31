import { useState } from "react";
import { CalendarCog } from "lucide-react";
import { ProWeeklyEditor } from "./ProWeeklyEditor";
import { ProBlocks } from "./ProBlocks";
import { ProServices } from "./ProServices";
import { DIR_AGENDA_COPY } from "@directorio-public/data/directorio-agenda.copy";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R37a/b · Config de agenda del pro: tres pestañas (Disponibilidad | Bloqueos | Servicios). Reusa el
// patrón del agente de Citas del tenant (engranaje de configuración), con backend propio del pro (auth.uid()).
export function ProAgendaConfig({ lang }: { lang: DirLang }) {
  const c = DIR_AGENDA_COPY[lang];
  const [tab, setTab] = useState<"avail" | "blocks" | "services">("avail");
  const btn = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-bold ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <CalendarCog className="h-5 w-5 text-primary" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setTab("avail")} className={btn(tab === "avail")}>{c.tabAvailability}</button>
          <button type="button" onClick={() => setTab("blocks")} className={btn(tab === "blocks")}>{c.tabBlocks}</button>
          <button type="button" onClick={() => setTab("services")} className={btn(tab === "services")}>{c.tabServices}</button>
        </div>
      </div>
      {tab === "avail" && <ProWeeklyEditor c={c} />}
      {tab === "blocks" && <ProBlocks c={c} />}
      {tab === "services" && <ProServices c={c} />}
    </div>
  );
}
