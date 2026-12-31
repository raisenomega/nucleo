import { ProAgendaConfig } from "./ProAgendaConfig";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R37a · Pestaña Agenda del panel del pro: config de disponibilidad (horario semanal + timezone + buffer)
// y bloqueos, reusando el patrón del agente de Citas del tenant. La disponibilidad coarse (estado/nota/franjas
// R19/R29) sigue accesible desde el editor de perfil (ProProfileEditor).
export function ProAgenda({ lang }: { lang: DirLang }) {
  return <ProAgendaConfig lang={lang} />;
}
