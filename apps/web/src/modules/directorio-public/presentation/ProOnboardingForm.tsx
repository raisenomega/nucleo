import type { DirectorioCategory, ProOnboardingInput } from "@shared/directorio/professional.types";
import type { DIR_COPY, DirLang } from "@directorio-public/data/copy";

type Copy = (typeof DIR_COPY)[DirLang];
type Set = <K extends keyof ProOnboardingInput>(k: K, v: ProOnboardingInput[K]) => void;
interface Props {
  c: Copy; form: ProOnboardingInput; set: Set; cats: DirectorioCategory[];
  busy: boolean; err: string | null; onSubmit: () => void; lang: "es" | "en";
  hideHeader?: boolean; submitLabel?: string;
}

const fld = "w-full rounded-lg bg-secondary p-3 text-foreground";
const lbl = "text-xs font-bold text-muted-foreground";

// DIR-1d · Campos de la tarjeta del profesional.
export function ProOnboardingForm({ c, form, set, cats, busy, err, onSubmit, lang, hideHeader, submitLabel }: Props) {
  const text = (k: keyof ProOnboardingInput, label: string) => (
    <label className="block space-y-1"><span className={lbl}>{label}</span>
      <input value={String(form[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} className={fld} /></label>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="w-full max-w-lg space-y-3">
      {!hideHeader && <div><h1 className="font-display text-2xl font-bold">{c.onbTitle}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{c.onbSub}</p></div>}
      {text("displayName", c.onbName)}
      <label className="block space-y-1"><span className={lbl}>{c.onbCategory}</span>
        <select value={form.category} onChange={(e) => set("category", e.target.value)} className={fld}>
          <option value="">—</option>
          {cats.map((k) => <option key={k.key} value={k.key}>{lang === "en" ? k.labelEn : k.labelEs}</option>)}
        </select></label>
      {text("specialty", c.onbSpecialty)}
      <label className="block space-y-1"><span className={lbl}>{c.onbServices}</span>
        <input onChange={(e) => set("services", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} className={fld} /></label>
      <div className="grid grid-cols-2 gap-3">{text("licenseNumber", c.onbLicense)}{text("licenseBoard", c.onbBoard)}</div>
      <label className="block space-y-1"><span className={lbl}>{c.onbYears}</span>
        <input type="number" min={0} onChange={(e) => set("yearsExperience", e.target.value === "" ? null : Number(e.target.value))} className={fld} /></label>
      {text("rateDisplay", c.onbRate)}
      {text("coverageZone", c.onbZone)}
      <label className="block space-y-1"><span className={lbl}>{c.onbBio}</span>
        <textarea value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} className={fld} /></label>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary p-3 font-bold text-primary-foreground disabled:opacity-50">
        {busy ? "…" : submitLabel ?? c.onbSubmit}</button>
    </form>
  );
}
