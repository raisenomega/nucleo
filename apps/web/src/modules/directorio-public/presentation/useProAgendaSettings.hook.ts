// DIR-R37a · Estado editable de los ajustes de agenda del pro (timezone + buffer + horario semanal).
import { useEffect, useState } from "react";
import { getAgendaSettings, setAgendaSettings, type WeeklySchedule } from "@shared/directorio/directorio-agenda";

export function useProAgendaSettings() {
  const [timezone, setTimezone] = useState("America/Puerto_Rico");
  const [buffer, setBuffer] = useState(15);
  const [schedule, setSchedule] = useState<WeeklySchedule>({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    void getAgendaSettings().then((s) => {
      setTimezone(s.timezone); setBuffer(s.bufferMinutes); setSchedule(s.weeklySchedule); setLoaded(true);
    });
  }, []);
  const save = () => setAgendaSettings({ timezone, bufferMinutes: buffer, weeklySchedule: schedule });
  return { timezone, setTimezone, buffer, setBuffer, schedule, setSchedule, loaded, save };
}
