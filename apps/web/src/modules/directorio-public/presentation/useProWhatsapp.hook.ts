// DIR-R13 · Editor del WhatsApp propio del pro: carga su valor, edita número + público/privado, guarda.
import { useEffect, useState } from "react";
import { getMyWhatsapp, setMyWhatsapp } from "@shared/directorio/directorio-whatsapp.repository";

export function useProWhatsapp() {
  const [number, setNumber] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    void getMyWhatsapp().then((w) => { setNumber(w.whatsapp); setIsPublic(w.isPublic); }).finally(() => setLoading(false));
  }, []);
  const save = async () => {
    setSaving(true); setSaved(false);
    const err = await setMyWhatsapp(number, isPublic);
    setSaving(false);
    if (!err) setSaved(true);
    return err;
  };
  const edit = (v: string) => { setNumber(v); setSaved(false); };
  const toggle = (v: boolean) => { setIsPublic(v); setSaved(false); };
  return { number, edit, isPublic, toggle, loading, saving, saved, save };
}
