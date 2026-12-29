import { MessageCircle } from "lucide-react";
import { DIR_PROFILE_COPY, type DirProfileLang } from "@directorio-public/data/directorio-profile.copy";
import { useProWhatsapp } from "./useProWhatsapp.hook";

// DIR-R13 · El pro edita su WhatsApp (número + público/privado). No bloqueante: privado = no se expone.
export function ProWhatsappEditor({ lang }: { lang: DirProfileLang }) {
  const c = DIR_PROFILE_COPY[lang];
  const w = useProWhatsapp();
  if (w.loading) return null;
  return (
    <section className="mb-6 rounded-xl border border-border bg-card p-4">
      <h2 className="mb-2 inline-flex items-center gap-2 text-sm font-bold text-foreground"><MessageCircle className="h-4 w-4" />{c.waTitle}</h2>
      <input value={w.number} onChange={(e) => w.edit(e.target.value)} placeholder={c.waPlaceholder} inputMode="tel"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
      <label className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" checked={w.isPublic} onChange={(e) => w.toggle(e.target.checked)} className="h-4 w-4" />
        {c.waPublic}
      </label>
      <p className="mt-1 text-xs text-muted-foreground">{c.waHint}</p>
      <button type="button" disabled={w.saving} onClick={() => void w.save()}
        className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {w.saved ? c.waSaved : c.waSave}
      </button>
    </section>
  );
}
