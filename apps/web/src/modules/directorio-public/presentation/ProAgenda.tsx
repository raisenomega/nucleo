import { ProAgendaBoard } from "./ProAgendaBoard";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R37c · Pestaña Agenda del panel del pro: tablero de citas (grid + Nueva Cita) con engranaje a la config
// (Disponibilidad/Bloqueos/Servicios de R37a/b). La disponibilidad coarse previa sigue en ProProfileEditor.
export function ProAgenda({ lang }: { lang: DirLang }) {
  return <ProAgendaBoard lang={lang} />;
}
