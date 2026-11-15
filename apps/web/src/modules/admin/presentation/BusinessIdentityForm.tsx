import { useEffect, useState } from "react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useBrand } from "@shared/providers/BrandProvider";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";
import { RubroModal } from "@admin/presentation/RubroModal";

type Profile = Record<string, string>;
type Rubro = { id: string; label: string; recommended_basis: string | null };
const RUBROS: { v: string; basis: "cash" | "accrual" }[] = [
  { v: "servicios", basis: "cash" }, { v: "comercio", basis: "accrual" }, { v: "restaurante", basis: "cash" },
  { v: "profesional", basis: "cash" }, { v: "construccion", basis: "accrual" }, { v: "manufactura", basis: "accrual" },
  { v: "salud", basis: "cash" }, { v: "otro", basis: "cash" },
];
const FIELDS: { k: string; label: TranslationKey }[] = [
  { k: "ein", label: "bpEin" }, { k: "merchant_number", label: "bpMerchant" }, { k: "incorporation_number", label: "bpIncorp" },
  { k: "fiscal_address", label: "bpAddress" }, { k: "fiscal_city", label: "bpCity" }, { k: "fiscal_state", label: "bpState" },
  { k: "fiscal_zip", label: "bpZip" }, { k: "insurance_policy", label: "bpInsurance" },
];

// Identidad legal/fiscal del tenant + recomendación determinista rubro→base (predefinidos + rubros propios).
export function BusinessIdentityForm() {
  const { t } = useI18n();
  const brand = useBrand();
  const toast = useToast();
  const [p, setP] = useState<Profile>({});
  const [rubros, setRubros] = useState<Rubro[]>([]);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const loadRubros = () => void supabase.rpc("get_tenant_rubros").then(({ data }) => setRubros((data as Rubro[]) ?? []));
  useEffect(() => { void supabase.rpc("get_business_profile").then(({ data }) => setP((data as Profile) ?? {})); loadRubros(); }, []);
  const set = (k: string, v: string) => setP((x) => ({ ...x, [k]: v }));
  async function save() {
    setSaving(true);
    const { error } = await supabase.rpc("set_business_profile", { p });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    brand.reload(); toast.success(t("saved"));
  }
  const bt = p.business_type ?? "";
  const isCustom = !!bt && !RUBROS.some((r) => r.v === bt) && !rubros.some((r) => r.label === bt);
  const rec = RUBROS.find((r) => r.v === bt)?.basis ?? (rubros.find((r) => r.label === bt)?.recommended_basis as "cash" | "accrual" | null) ?? null;
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "text-xs font-bold text-muted-foreground";
  return (
    <div className="space-y-3">
      {p.legal_name && <p className="text-xs text-muted-foreground">{t("legalNameLbl")}: <span className="font-bold text-foreground">{p.legal_name}</span></p>}
      <div className="grid grid-cols-2 gap-2">
        <label className="col-span-2 space-y-1"><span className={lbl}>{t("businessRubro")}</span>
          <div className="flex gap-2">
            <select value={bt} onChange={(e) => set("business_type", e.target.value)} className={fld}>
              <option value="">—</option>
              {RUBROS.map((r) => <option key={r.v} value={r.v}>{t(("rubro_" + r.v) as TranslationKey)}</option>)}
              {rubros.map((r) => <option key={r.id} value={r.label}>{r.label}</option>)}
              {isCustom && <option value={bt}>{bt}</option>}
            </select>
            <button type="button" onClick={() => setModal(true)} title={t("newRubro")} className="shrink-0 rounded-lg border border-border px-3 text-sm font-bold text-muted-foreground hover:bg-muted">+</button>
          </div></label>
        <label className="col-span-2 space-y-1"><span className={lbl}>{t("bpEntity")}</span>
          <select value={p.entity_type ?? ""} onChange={(e) => set("entity_type", e.target.value)} className={fld}>
            <option value="">—</option>{["llc", "corporation", "individuo", "sociedad", "sin_fines"].map((v) => <option key={v} value={v}>{t(("ent_" + v) as TranslationKey)}</option>)}</select></label>
        {FIELDS.map((f) => <label key={f.k} className="space-y-1"><span className={lbl}>{t(f.label)}</span>
          <input value={p[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} className={fld} /></label>)}
      </div>
      {rec && <p className="text-xs text-muted-foreground">{t("recommendedBasis")}: <span className="font-bold text-foreground">{t(rec === "cash" ? "basisCash" : "basisAccrual")}</span> — {t("recommendedBasisHint")}</p>}
      <button type="button" disabled={saving} onClick={() => void save()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("save")}</button>
      {modal && <RubroModal onClose={() => setModal(false)} onDone={(label) => { set("business_type", label); loadRubros(); setModal(false); }} />}
    </div>
  );
}
