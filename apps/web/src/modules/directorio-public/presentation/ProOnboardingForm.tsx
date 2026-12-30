import type { ReactNode } from "react";
import type { DirectorioCategory, ProOnboardingInput } from "@shared/directorio/professional.types";
import type { DIR_COPY, DirLang } from "@directorio-public/data/copy";

type Copy = (typeof DIR_COPY)[DirLang];
type Set = <K extends keyof ProOnboardingInput>(k: K, v: ProOnboardingInput[K]) => void;
interface Props {
  c: Copy; form: ProOnboardingInput; set: Set; cats: DirectorioCategory[];
  busy: boolean; err: string | null; onSubmit: () => void; lang: "es" | "en";
  hideHeader?: boolean; submitLabel?: string; wide?: boolean; hideSubmit?: boolean; afterSpecialty?: ReactNode;
}

const fld = "w-full rounded-lg bg-secondary p-3 text-foreground";
const lbl = "text-xs font-bold text-muted-foreground";
const span2 = "md:col-span-2";

// DIR-1d/R26 · Campos de la tarjeta del profesional. Layout multi-columna (grid md:2) de extremo a extremo;
// `wide` (en el modal de Editar perfil) lo lleva a ancho completo sin tope, para llenar sin scroll.
export function ProOnboardingForm({ c, form, set, cats, busy, err, onSubmit, lang, hideHeader, submitLabel, wide, hideSubmit, afterSpecialty }: Props) {
  const text = (k: keyof ProOnboardingInput, label: string, full?: boolean) => (
    <label className={`block space-y-1 ${full ? span2 : ""}`}><span className={lbl}>{label}</span>
      <input value={String(form[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} className={fld} /></label>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className={`w-full space-y-4 ${wide ? "" : "max-w-3xl"}`}>
      {!hideHeader && <div><h1 className="font-display text-2xl font-bold">{c.onbTitle}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{c.onbSub}</p></div>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {text("displayName", c.onbName, true)}
        <label className="block space-y-1"><span className={lbl}>{c.onbCategory}</span>
          <select value={form.category} onChange={(e) => set("category", e.target.value)} className={fld}>
            <option value="">—</option>
            {cats.map((k) => <option key={k.key} value={k.key}>{lang === "en" ? k.labelEn : k.labelEs}</option>)}
          </select></label>
        {text("specialty", c.onbSpecialty)}
        {afterSpecialty && <div className="md:col-span-2">{afterSpecialty}</div>}
        <label className="block space-y-1 md:col-span-2"><span className={lbl}>{c.onbServices}</span>
          <input value={form.services.join(", ")} onChange={(e) => set("services", e.target.value.split(",").map((x) => x.trim()))} className={fld} /></label>
        {text("licenseNumber", c.onbLicense)}
        {text("licenseBoard", c.onbBoard)}
        <label className="block space-y-1"><span className={lbl}>{c.onbYears}</span>
          <input type="number" min={0} value={form.yearsExperience ?? ""} onChange={(e) => set("yearsExperience", e.target.value === "" ? null : Number(e.target.value))} className={fld} /></label>
        {text("rateDisplay", c.onbRate)}
        {text("coverageZone", c.onbZone, true)}
        <label className="block space-y-1 md:col-span-2"><span className={lbl}>{c.onbBio}</span>
          <textarea value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} className={fld} /></label>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {!hideSubmit && <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary p-3 font-bold text-primary-foreground disabled:opacity-50">
        {busy ? "…" : submitLabel ?? c.onbSubmit}</button>}
    </form>
  );
}
