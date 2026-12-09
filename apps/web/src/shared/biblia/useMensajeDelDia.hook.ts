import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { fetchMensajeDelDia, todayLocal, type MensajeDia } from "@shared/biblia/biblia-mensaje";

const GAP = 4 * 3600 * 1000; // 2.ª aparición: a ~4h de la primera.
type Est = { dismiss_count: number; last_dismiss_at: string | null; answered: boolean };
const fecha = todayLocal;

// Mensaje del día (in-app, por usuario). Fuente = mensaje del tenant si el CEO/COO lo escribió, si no el
// versículo auto. Cadencia: visible hasta [x]; si no contesta (reflexión o Amén) reaparece 1 vez más (~4h).
export function useMensajeDelDia() {
  const { locale } = useI18n();
  const f = fecha();
  const [passage, setPassage] = useState<MensajeDia | null>(null);
  const [st, setSt] = useState<{ dismiss: number; last: number; answered: boolean }>({ dismiss: 0, last: 0, answered: false });
  const [hidden, setHidden] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const est = await supabase.from("biblia_dia_estado").select("dismiss_count,last_dismiss_at,answered").eq("fecha", f).maybeSingle();
      const dev = await supabase.from("biblia_devocional").select("reflexion").eq("fecha", f).maybeSingle();
      const p = await fetchMensajeDelDia(locale).catch(() => null);
      if (!alive) return;
      const e = est.data as Est | null;
      const reflexion = (dev.data as { reflexion: string } | null)?.reflexion?.trim();
      setSt({ dismiss: e?.dismiss_count ?? 0, last: e?.last_dismiss_at ? Date.parse(e.last_dismiss_at) : 0, answered: !!e?.answered || !!reflexion });
      setPassage(p); setReady(true);
    })();
    return () => { alive = false; };
  }, [f, locale]);
  const visible = ready && !hidden && !!passage && !st.answered && st.dismiss < 2 && (st.dismiss === 0 || Date.now() - st.last >= GAP);
  const dismiss = async () => {
    setHidden(true); const next = { ...st, dismiss: st.dismiss + 1, last: Date.now() }; setSt(next);
    await supabase.from("biblia_dia_estado").upsert({ fecha: f, dismiss_count: next.dismiss, last_dismiss_at: new Date().toISOString() }, { onConflict: "tenant_id,user_id,fecha" });
  };
  const amen = async () => {
    setHidden(true); setSt({ ...st, answered: true });
    await supabase.from("biblia_dia_estado").upsert({ fecha: f, answered: true }, { onConflict: "tenant_id,user_id,fecha" });
  };
  return { visible, passage, dismiss, amen };
}
