import { useEffect, useState } from "react";
import { getMyAvailability, setMyAvailability } from "@shared/directorio/directorio-availability";

// DIR-R19/R27 · Estado de disponibilidad del pro. Precarga y expone `save` (sin botón propio: lo persiste
// el único "Guardar cambios" del editor).
export function useProAvailability() {
  const [status, setStatus] = useState("disponible");
  const [note, setNote] = useState("");
  const [hours, setHours] = useState<string[]>([]);
  useEffect(() => {
    void getMyAvailability().then((a) => {
      if (a) { setStatus(a.status || "disponible"); setNote(a.note); setHours([...a.hours]); }
    });
  }, []);
  const toggleHour = (h: string) => setHours((hs) => (hs.includes(h) ? hs.filter((x) => x !== h) : [...hs, h]));
  const save = () => setMyAvailability({ status, note, hours });
  return { status, note, hours, setStatus, setNote, toggleHour, save };
}
