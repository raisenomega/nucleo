import { useEffect, useState } from "react";
import { getMyAvailability, setMyAvailability } from "@shared/directorio/directorio-availability";

// DIR-R19 · Estado del editor de disponibilidad del pro: precarga y guarda vía set_my_availability.
export function useProAvailability(onSaved: () => void) {
  const [status, setStatus] = useState("disponible");
  const [note, setNote] = useState("");
  const [hours, setHours] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    void getMyAvailability().then((a) => {
      if (a) { setStatus(a.status || "disponible"); setNote(a.note); setHours([...a.hours]); }
    });
  }, []);
  const toggleHour = (h: string) => setHours((hs) => (hs.includes(h) ? hs.filter((x) => x !== h) : [...hs, h]));
  const submit = async () => {
    setBusy(true); setErr(null);
    const e = await setMyAvailability({ status, note, hours });
    setBusy(false);
    if (e) { setErr(e); return; }
    onSaved();
  };
  return { status, note, hours, setStatus, setNote, toggleHour, submit, busy, err };
}
