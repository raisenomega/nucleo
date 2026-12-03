import { useEffect, useState } from "react";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useEmailSignature, type SigProfile } from "@connectors/application/useEmailSignature.hook";

// R7a: cada empleado ajusta SUS datos de firma (cargo, teléfono, redes). La plantilla/identidad es por tenant.
export function SignatureConfigPage({ onBack }: { onBack: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { get, save } = useEmailSignature();
  const [p, setP] = useState<SigProfile>({ title: "", phone: "", socials: [] });
  const [busy, setBusy] = useState(false); const [ok, setOk] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { void get().then(setP); }, [get]);
  const setSocial = (i: number, k: "label" | "url", v: string) => setP((x) => ({ ...x, socials: x.socials.map((s, j) => j === i ? { ...s, [k]: v } : s) }));
  const addSocial = () => setP((x) => ({ ...x, socials: [...x.socials, { label: "", url: "" }] }));
  const delSocial = (i: number) => setP((x) => ({ ...x, socials: x.socials.filter((_, j) => j !== i) }));
  const onSave = async () => { setBusy(true); setErr(""); const e = await save({ ...p, socials: p.socials.filter((s) => s.url.trim()) }); setBusy(false); if (e) setErr(e); else { setOk(true); setTimeout(() => setOk(false), 1500); } };
  const inp = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
  const lbl = "text-xs font-bold text-muted-foreground";
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={es ? "Volver" : "Back"} className="rounded-lg p-1 text-muted-foreground hover:bg-secondary"><ArrowLeft className="h-5 w-5" /></button>
        <h3 className="font-bold text-foreground">{es ? "Configuración de firma" : "Signature settings"}</h3>
      </div>
      <p className="text-xs text-muted-foreground">{es ? "Tus datos personales para la firma. La identidad de la empresa y el departamento se agregan solos." : "Your personal signature details. Company identity and department are added automatically."}</p>
      <label className="block space-y-1"><span className={lbl}>{es ? "Cargo / puesto" : "Title / role"}</span>
        <input value={p.title} onChange={(e) => setP((x) => ({ ...x, title: e.target.value }))} className={inp} /></label>
      <label className="block space-y-1"><span className={lbl}>{es ? "Teléfono" : "Phone"}</span>
        <input value={p.phone} onChange={(e) => setP((x) => ({ ...x, phone: e.target.value }))} className={inp} /></label>
      <div className="space-y-2">
        <span className={lbl}>{es ? "Redes / enlaces" : "Social / links"}</span>
        {p.socials.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <input value={s.label} onChange={(e) => setSocial(i, "label", e.target.value)} placeholder={es ? "Etiqueta" : "Label"} className={`${inp} max-w-[9rem]`} />
            <input value={s.url} onChange={(e) => setSocial(i, "url", e.target.value)} placeholder="https://…" className={inp} />
            <button type="button" onClick={() => delSocial(i)} aria-label={es ? "Quitar" : "Remove"} className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={addSocial} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-muted-foreground hover:bg-secondary"><Plus className="h-4 w-4" />{es ? "Agregar" : "Add"}</button>
      </div>
      {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
      {ok && <p className="text-xs text-green-600">{es ? "Guardado" : "Saved"}</p>}
      <button type="button" disabled={busy} onClick={() => void onSave()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Guardar" : "Save")}</button>
    </div>
  );
}
