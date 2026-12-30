import { useEffect, useState } from "react";
import { listDirectorioCategories } from "@shared/directorio/directorio.repository";
import { getMyProfessionalEdit, updateMyProfessional } from "@shared/directorio/directorio-onboarding";
import type { DirectorioCategory, ProOnboardingInput } from "@shared/directorio/professional.types";
import { useProRate } from "@directorio-public/presentation/useProRate.hook";
import { useProAvailability } from "@directorio-public/presentation/useProAvailability.hook";

const EMPTY: ProOnboardingInput = {
  displayName: "", category: "", specialty: "", services: [],
  licenseNumber: "", licenseBoard: "", yearsExperience: null, rateDisplay: "", coverageZone: "", bio: "",
  taxId: "", coverageZones: [],
};

// DIR-R17/R27 · Edición de la ficha propia. Precarga ficha + categorías + tarifa + disponibilidad, y un ÚNICO
// `submit` persiste todo (update_my_professional + set_my_rate + set_my_availability) antes de cerrar.
export function useProProfileEdit(onSaved: () => void) {
  const [form, setForm] = useState<ProOnboardingInput>(EMPTY);
  const [cats, setCats] = useState<DirectorioCategory[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const rate = useProRate();
  const avail = useProAvailability();
  useEffect(() => {
    void (async () => {
      const [mine, categories] = await Promise.all([getMyProfessionalEdit(), listDirectorioCategories()]);
      if (mine) setForm(mine);
      setCats(categories);
    })();
  }, []);
  const set = <K extends keyof ProOnboardingInput>(k: K, v: ProOnboardingInput[K]) =>
    setForm((f) => ({ ...f, [k]: v }));
  const submit = async () => {
    setBusy(true); setErr(null);
    const clean = { ...form, services: form.services.filter((s) => s.trim() !== "") };
    const e = (await updateMyProfessional(clean)) || (await rate.save()) || (await avail.save());
    setBusy(false);
    if (e) { setErr(e); return; }
    onSaved();
  };
  return { form, cats, set, submit, busy, err, rate, avail };
}
