import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { uploadPortfolioMedia, addPortfolioItem } from "@shared/directorio/directorio-portfolio";
import { DIR_PORTFOLIO_COPY, type DirPortfolioLang } from "@directorio-public/data/directorio-portfolio.copy";

// DIR-R36 · Form del pro: elige foto/video (preview) + título/fecha/descripción → sube a storage y registra el item.
export function ProPortfolioForm({ lang, onAdded }: { lang: DirPortfolioLang; onAdded: () => void }) {
  const c = DIR_PORTFOLIO_COPY[lang];
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const input = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";

  function pick(f: File | undefined) {
    if (!f) return;
    setErr(""); setFile(f); setPreview(URL.createObjectURL(f));
  }
  async function submit() {
    if (!file) return;
    setBusy(true);
    const up = await uploadPortfolioMedia(file);
    if ("error" in up) { setBusy(false); setErr(up.error === "file_too_large" ? c.tooLarge : c.addErr); return; }
    const r = await addPortfolioItem(up.url, up.type, title, date || null, desc);
    setBusy(false);
    if (r) { setErr(c.addErr); return; }
    setFile(null); setPreview(""); setTitle(""); setDate(""); setDesc(""); onAdded();
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-3 rounded-xl border border-border p-4">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-border py-6 text-sm text-muted-foreground hover:bg-secondary">
        <UploadCloud className="h-6 w-6" />{c.pickMedia}
        <input type="file" accept="image/*,video/*" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; pick(f); }} />
      </label>
      {preview && (file?.type.startsWith("video/")
        ? <video src={preview} controls className="max-h-48 w-full rounded-lg bg-black/90 object-contain" />
        : <img src={preview} alt="" className="max-h-48 w-full rounded-lg object-contain" />)}
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={c.titleLabel} className={input} />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label={c.dateLabel} className={input} />
      <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={c.descLabel} rows={2} className={input} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="submit" disabled={!file || busy}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {busy ? c.uploading : c.add}
      </button>
    </form>
  );
}
