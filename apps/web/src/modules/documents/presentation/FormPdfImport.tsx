import { useState } from "react";
import { FileUp } from "lucide-react";
import { supabase } from "@shared/lib/supabase";

const toBase64 = (f: File) => new Promise<string>((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).replace(/^data:.*;base64,/, ""));
  r.onerror = () => rej(r.error);
  r.readAsDataURL(f);
});

// FF-11a.2b · Sube el PDF oficial → Edge form-extract (IA) → PROPONE las líneas en JSON. Legal-first: solo
// precarga; el super-admin revisa y publica con "Cargar en bloque". No publica nada por sí solo.
export function FormPdfImport({ formCode, onLines }: { formCode: string; onLines: (lines: unknown[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setMsg("Leyendo el PDF con IA…");
    try {
      const pdf_base64 = await toBase64(file);
      const { data, error } = await supabase.functions.invoke("form-extract", { body: { pdf_base64, form_code: formCode } });
      const d = (data ?? {}) as { lines?: unknown[]; error?: string };
      if (error || d.error) { setMsg(`No se pudo extraer${d.error ? `: ${d.error}` : ""}.`); return; }
      const lines = d.lines ?? [];
      onLines(lines);
      setMsg(`La IA propuso ${lines.length} líneas — revísalas abajo y pulsa "Cargar en bloque".`);
    } catch { setMsg("No se pudo leer el PDF."); }
    finally { setBusy(false); }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-foreground hover:bg-secondary">
        <FileUp className="h-4 w-4" /> {busy ? "Procesando…" : "Subir PDF (IA propone)"}
        <input type="file" accept="application/pdf" className="hidden" disabled={busy} onChange={(e) => void pick(e.target.files?.[0])} />
      </label>
      {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
    </div>
  );
}
