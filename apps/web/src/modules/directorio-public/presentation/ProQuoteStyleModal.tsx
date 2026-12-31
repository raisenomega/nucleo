import { useEffect, useRef, useState } from "react";
import { Palette, ImageUp } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useToast } from "@shared/providers/toast-context";
import { getProQuoteStyle, saveProQuoteStyle, uploadProQuoteLogo } from "@shared/directorio/directorio-quote-style";
import { openProStylePreview } from "@shared/directorio/pro-quote-preview";
import { STYLE_COPY } from "@directorio-public/data/pro-style.copy";

// R5b · Editor de estilo de la cotización del pro: color primario + acento + logo, con vista previa del PDF antes de guardar.
// La plantilla vive en professionals (reusable); se congela por cotización al guardar (snapshot R5a). Default navy en runtime (sin literal hex).
const hex = (r: number, g: number, b: number) => "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
const DEF_P = hex(26, 26, 46);
const DEF_A = hex(74, 74, 106);

export function ProQuoteStyleModal({ onClose }: { onClose: () => void }) {
  const lang = currentLang() === "en" ? "en" : "es"; const s = STYLE_COPY[lang]; const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [primary, setPrimary] = useState(""); const [accent, setAccent] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { void getProQuoteStyle().then((v) => { if (v) { setPrimary(v.primaryColor); setAccent(v.accentColor); setLogoUrl(v.logoUrl); } }); }, []);
  async function pick(file: File) {
    setErr(""); setBusy(true); const up = await uploadProQuoteLogo(file); setBusy(false);
    if ("error" in up) { setErr(up.error === "file_too_large" ? s.tooLarge : up.error); return; }
    setLogoUrl(up.url);
  }
  const style = { primaryColor: primary, accentColor: accent, logoUrl };
  async function save() {
    setBusy(true); const e = await saveProQuoteStyle(style); setBusy(false);
    if (e) { setErr(e); return; } toast.success(s.saved); onClose();
  }
  const cBox = "h-10 w-16 cursor-pointer rounded-lg border border-border bg-background";
  const colorRow = "flex items-center justify-between gap-3 text-sm font-bold text-foreground";
  return (
    <CenteredModal title={s.title} icon={<Palette className="h-4 w-4" />} onClose={onClose} closeLabel={s.close} widthClass="max-w-md">
      <div className="space-y-4 p-1">
        <label className={colorRow}>{s.primary}
          <input type="color" value={primary || DEF_P} onChange={(e) => setPrimary(e.target.value)} className={cBox} /></label>
        <label className={colorRow}>{s.accent}
          <input type="color" value={accent || DEF_A} onChange={(e) => setAccent(e.target.value)} className={cBox} /></label>
        <div className="flex items-center gap-3">
          {logoUrl ? <img src={logoUrl} alt="" className="h-12 w-12 rounded object-contain" /> : null}
          <button type="button" disabled={busy} onClick={() => ref.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground disabled:opacity-50">
            <ImageUp className="h-3.5 w-3.5" />{busy ? s.uploading : logoUrl ? s.logoReplace : s.logoPick}</button>
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ""; }} />
        </div>
        {err ? <p className="text-xs text-destructive">{err}</p> : null}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={() => void openProStylePreview(style, s.bizName, lang)}
            className="rounded-lg bg-secondary px-4 py-2 text-sm font-bold">{s.preview}</button>
          <button type="button" disabled={busy} onClick={() => void save()}
            className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-bold disabled:opacity-50">{s.save}</button>
        </div>
      </div>
    </CenteredModal>
  );
}
