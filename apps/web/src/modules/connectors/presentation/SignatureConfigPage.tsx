import { useEffect, useState } from "react";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { useBrand } from "@shared/providers/BrandProvider";
import { useEmailSignature, type SigProfile, type SigContext } from "@connectors/application/useEmailSignature.hook";
import { SignaturePreview } from "@connectors/presentation/SignaturePreview";
import { NET_OPTIONS } from "@connectors/application/signature-socials";
import type { SigInput, Template } from "@connectors/application/signature-template";

// R7b-2: el empleado ajusta sus datos, elige plantilla (clásica/moderna) y ve el preview real antes de guardar.
export function SignatureConfigPage({ onBack, mailboxId }: { onBack: () => void; mailboxId: string }) {
  const { locale } = useI18n(); const es = locale === "es"; const brand = useBrand(); const toast = useToast();
  const { get, save, context } = useEmailSignature();
  const [p, setP] = useState<SigProfile>({ title: "", phone: "", socials: [], template: "classic" });
  const [ctx, setCtx] = useState<SigContext | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { void get().then(setP); }, [get]);
  useEffect(() => { void context(mailboxId).then(setCtx); }, [context, mailboxId]);
  const setSocial = (i: number, k: "label" | "url", v: string) => setP((x) => ({ ...x, socials: x.socials.map((s, j) => j === i ? { ...s, [k]: v } : s) }));
  const onSave = async () => {
    setBusy(true);
    const socials = p.socials.filter((s) => s.url.trim());
    const e = await save({ ...p, socials });
    setBusy(false);
    if (e) { toast.error(es ? "No se pudo guardar la firma" : "Could not save signature"); return; }
    setP((x) => ({ ...x, socials }));
    toast.success(es ? "Firma guardada" : "Signature saved");
  };
  const input: SigInput = {
    name: ctx?.name ?? "", title: p.title, phone: p.phone, socials: p.socials, department: ctx?.department ?? "",
    email: ctx?.email ?? "", address: ctx?.address ?? "", company: ctx?.company ?? "", companyPhone: ctx?.company_phone ?? "",
    avatar: ctx?.avatar ?? "", logo: brand.logoUrl ?? "", primary: brand.theme?.primaryColor ?? "", accent: brand.theme?.accentColor ?? "",
  };
  const inp = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
  const lbl = "text-xs font-bold text-muted-foreground";
  const tpl = (v: Template, t: string) => <button key={v} type="button" onClick={() => setP((x) => ({ ...x, template: v }))} className={`rounded-lg border px-3 py-1.5 text-sm font-bold ${p.template === v ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-secondary"}`}>{t}</button>;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={es ? "Volver" : "Back"} className="rounded-lg p-1 text-muted-foreground hover:bg-secondary"><ArrowLeft className="h-5 w-5" /></button>
        <h3 className="font-bold text-foreground">{es ? "Configuración de firma" : "Signature settings"}</h3>
      </div>
      <SignaturePreview input={input} template={p.template} />
      <div className="flex flex-wrap items-center gap-2"><span className={lbl}>{es ? "Plantilla" : "Template"}</span>{tpl("classic", es ? "Clásica" : "Classic")}{tpl("modern", es ? "Moderna" : "Modern")}{tpl("dynamic", es ? "Dinámica" : "Dynamic")}</div>
      <label className="block space-y-1"><span className={lbl}>{es ? "Cargo / puesto" : "Title / role"}</span>
        <input value={p.title} onChange={(e) => setP((x) => ({ ...x, title: e.target.value }))} className={inp} /></label>
      <label className="block space-y-1"><span className={lbl}>{es ? "Teléfono" : "Phone"}</span>
        <input value={p.phone} onChange={(e) => setP((x) => ({ ...x, phone: e.target.value }))} className={inp} /></label>
      <div className="space-y-2">
        <span className={lbl}>{es ? "Agrega tus redes sociales" : "Add your social networks"}</span>
        {p.socials.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <select value={s.label} onChange={(e) => setSocial(i, "label", e.target.value)} className={`${inp} max-w-[9rem]`}>
              <option value="">{es ? "Elegí una red" : "Pick a network"}</option>
              {NET_OPTIONS.map((n) => <option key={n.key} value={n.key}>{n.label}</option>)}
            </select>
            <input value={s.url} onChange={(e) => setSocial(i, "url", e.target.value)} placeholder="https://…" className={inp} />
            <button type="button" onClick={() => setP((x) => ({ ...x, socials: x.socials.filter((_, j) => j !== i) }))} aria-label={es ? "Quitar" : "Remove"} className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setP((x) => ({ ...x, socials: [...x.socials, { label: "", url: "" }] }))} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-muted-foreground hover:bg-secondary"><Plus className="h-4 w-4" />{es ? "Agregar" : "Add"}</button>
      </div>
      <button type="button" disabled={busy} onClick={() => void onSave()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Guardar" : "Save")}</button>
    </div>
  );
}
