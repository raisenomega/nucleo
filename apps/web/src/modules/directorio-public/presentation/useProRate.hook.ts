import { useEffect, useState } from "react";
import { getMyRate, setMyRate } from "@shared/directorio/directorio-rate";

// DIR-R20 · Estado del editor de tarifa por hora del pro: precarga min/max y guarda vía set_my_rate.
export function useProRate(onSaved: () => void) {
  const [min, setMin] = useState<number | null>(null);
  const [max, setMax] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { void getMyRate().then((r) => { if (r) { setMin(r.min); setMax(r.max); } }); }, []);
  const submit = async () => {
    setBusy(true); setErr(null);
    const e = await setMyRate({ min, max });
    setBusy(false);
    if (e) { setErr(e); return; }
    onSaved();
  };
  return { min, max, setMin, setMax, submit, busy, err };
}
