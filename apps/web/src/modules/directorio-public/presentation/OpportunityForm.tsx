import { useEffect, useState } from "react";
import { listDirectorioCategories } from "@shared/directorio/directorio.repository";
import { createOpportunity } from "@shared/directorio/directorio.opportunities.repository";
import { validateOpportunity } from "@shared/directorio/opportunity";
import { URGENCIES } from "@shared/directorio/service-request";
import type { DirectorioCategory } from "@shared/directorio/professional.types";
import type { DirTenantCopy, DirTenantLang } from "@directorio-public/data/directorio-tenant.copy";

// DIR-6a · Form de publicar una oportunidad abierta (categoría + qué necesitas + detalle + urgencia).
const FIELD = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
export function OpportunityForm({ lang, c, onPublished }: { lang: DirTenantLang; c: DirTenantCopy; onPublished: () => void }) {
  const [cats, setCats] = useState<DirectorioCategory[]>([]);
  const [category, setCategory] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [detail, setDetail] = useState("");
  const [urgency, setUrgency] = useState("normal");
  const [busy, setBusy] = useState(false);
  useEffect(() => { void listDirectorioCategories().then(setCats); }, []);
  const valid = validateOpportunity({ category, serviceType, detail });
  const submit = async () => {
    if (!valid) return;
    setBusy(true);
    const err = await createOpportunity({ category, serviceType, detail, urgency });
    setBusy(false);
    if (!err) { setCategory(""); setServiceType(""); setDetail(""); setUrgency("normal"); onPublished(); }
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-3 rounded-xl border border-border bg-card p-4">
      <h2 className="font-display font-bold text-foreground">{c.publishTitle}</h2>
      <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={c.oppCategory} className={FIELD}>
        <option value="">{c.oppCategory}</option>
        {cats.map((k) => <option key={k.key} value={k.key}>{lang === "en" ? k.labelEn : k.labelEs}</option>)}
      </select>
      <input value={serviceType} onChange={(e) => setServiceType(e.target.value)} placeholder={c.oppType} className={FIELD} />
      <textarea value={detail} onChange={(e) => setDetail(e.target.value)} placeholder={c.oppDetail} rows={3} className={FIELD} />
      <select value={urgency} onChange={(e) => setUrgency(e.target.value)} aria-label={c.oppUrgency} className={FIELD}>
        {URGENCIES.map((u) => <option key={u} value={u}>{c.urg[u]}</option>)}
      </select>
      <button type="submit" disabled={busy || !valid} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{c.oppPublish}</button>
    </form>
  );
}
