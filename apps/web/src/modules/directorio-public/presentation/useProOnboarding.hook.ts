import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { listDirectorioCategories } from "@shared/directorio/directorio.repository";
import { getMyProfessional, registerProfessional } from "@shared/directorio/directorio-onboarding";
import type { DirectorioCategory, MyProfessional, ProOnboardingInput } from "@shared/directorio/professional.types";

const EMPTY: ProOnboardingInput = {
  displayName: "", category: "", specialty: "", services: [],
  licenseNumber: "", licenseBoard: "", yearsExperience: null, rateDisplay: "", coverageZone: "", bio: "",
  taxId: "", coverageZones: [],
};

// DIR-1d · Estado del onboarding. El redirect por sesión lo decide ProAuthGuard; aquí solo se carga la ficha.
export function useProOnboarding() {
  const [loading, setLoading] = useState(true);
  const [ficha, setFicha] = useState<MyProfessional | null>(null);
  const [cats, setCats] = useState<DirectorioCategory[]>([]);
  const [form, setForm] = useState<ProOnboardingInput>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) { setLoading(false); return; }
      const [mine, categories] = await Promise.all([getMyProfessional(), listDirectorioCategories()]);
      const name = s.session.user.user_metadata?.display_name;
      if (typeof name === "string" && name) setForm((f) => ({ ...f, displayName: name }));
      setFicha(mine); setCats(categories); setLoading(false);
    })();
  }, []);

  const set = <K extends keyof ProOnboardingInput>(k: K, v: ProOnboardingInput[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setBusy(true); setErr(null);
    const clean = { ...form, services: form.services.filter((s) => s.trim() !== "") };
    const e = await registerProfessional(clean);
    setBusy(false);
    if (e) { setErr(e); return; }
    setFicha(await getMyProfessional());
  };

  return { loading, ficha, cats, form, set, submit, busy, err };
}
