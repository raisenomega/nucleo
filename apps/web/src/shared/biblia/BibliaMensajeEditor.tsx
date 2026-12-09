import { useEffect, useState } from "react";
import { Save, Check } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { todayLocal } from "@shared/biblia/biblia-mensaje";

// Editor del "mensaje del día" del tenant (solo CEO/COO; el chip solo aparece para ellos). Lo que escriban lo
// reciben hoy todos sus usuarios (banner + pestaña Devocional); si lo dejan vacío, cae al versículo automático.
export function BibliaMensajeEditor() {
  const { t } = useI18n();
  const f = todayLocal();
  const [texto, setTexto] = useState("");
  const [cita, setCita] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const { data } = await supabase.from("biblia_mensaje_dia").select("texto,cita").eq("fecha", f).maybeSingle();
      const m = data as { texto: string; cita: string | null } | null;
      if (alive && m) { setTexto(m.texto ?? ""); setCita(m.cita ?? ""); }
    })();
    return () => { alive = false; };
  }, [f]);
  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("biblia_mensaje_dia")
      .upsert({ fecha: f, texto, cita: cita || null, updated_at: new Date().toISOString() }, { onConflict: "tenant_id,fecha" });
    setSaving(false); setSaved(!error);
  };
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{t("bibliaMensajeHelp")}</p>
      <input value={cita} onChange={(e) => { setCita(e.target.value); setSaved(false); }} placeholder={t("bibliaMensajeCita")}
        className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground" />
      <textarea value={texto} onChange={(e) => { setTexto(e.target.value); setSaved(false); }} rows={6} placeholder={t("bibliaMensajePh")}
        className="w-full rounded-lg border border-border bg-background p-3 text-sm leading-relaxed text-foreground" />
      <button type="button" onClick={() => void save()} disabled={saving}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition disabled:opacity-50">
        {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{t(saved ? "bibliaDevSaved" : "bibliaDevSave")}
      </button>
    </div>
  );
}
