import { useEffect, useState } from "react";
import { getMyRate, setMyRate } from "@shared/directorio/directorio-rate";

// DIR-R20/R27 · Estado de la tarifa por hora del pro (min/max). Precarga y expone `save` (sin botón propio:
// lo persiste el único "Guardar cambios" del editor).
export function useProRate() {
  const [min, setMin] = useState<number | null>(null);
  const [max, setMax] = useState<number | null>(null);
  useEffect(() => { void getMyRate().then((r) => { if (r) { setMin(r.min); setMax(r.max); } }); }, []);
  const save = () => setMyRate({ min, max });
  return { min, max, setMin, setMax, save };
}
