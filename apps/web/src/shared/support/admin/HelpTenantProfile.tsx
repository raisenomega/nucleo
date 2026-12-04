import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { getTenantProfile, type TenantProfile } from "@shared/support/admin-tenant-profile";
import { HelpProfileField } from "@shared/support/admin/HelpProfileField";
import type { TranslationKey } from "@shared/i18n/translations.keys";

const ST: Record<string, TranslationKey> = { active: "hcStActive", suspended: "hcStSuspended", offboarding: "hcStOffboarding" };

// Perfil 360 del tenant seleccionado: identidad legal/fiscal + estado + agentes + connectors + contactos.
export function HelpTenantProfile({ id }: { id: string }) {
  const { t } = useI18n();
  const [p, setP] = useState<TenantProfile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true); void getTenantProfile(id).then((d) => { setP(d); setLoading(false); }); }, [id]);
  if (loading) return <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  if (!p) return null;
  const b = p.tenant;
  const addr = [b.fiscal_address, b.fiscal_city, b.fiscal_state, b.fiscal_zip].filter(Boolean).join(", ");
  return (
    <div className="space-y-3 rounded-lg border border-border bg-background p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-semibold text-foreground">{b.display_name || b.legal_name}</span>
        <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">{t(ST[b.status] ?? "hcStActive")}</span>
      </div>
      <div className="space-y-1">
        <HelpProfileField label={t("businessRubro")} value={b.business_type} />
        <HelpProfileField label={t("bpEntity")} value={b.entity_type} />
        <HelpProfileField label={t("bpEin")} value={b.ein} />
        <HelpProfileField label={t("bpMerchant")} value={b.merchant_number} />
        <HelpProfileField label={t("bpIncorp")} value={b.incorporation_number} />
        <HelpProfileField label={t("bpInsurance")} value={b.insurance_policy} />
        <HelpProfileField label={t("hcPhone")} value={b.contact_phone} />
        <HelpProfileField label={t("bpAddress")} value={addr || null} />
      </div>
      {p.agents.length > 0 ? <Chips title={t("hcAgents")} items={p.agents} /> : null}
      {p.connectors.length > 0 ? <Chips title={t("hcConnectors")} items={p.connectors} /> : null}
      {p.people.length > 0 ? <div className="space-y-1">
        <p className="text-xs font-semibold text-foreground">{t("biPeople")}</p>
        {p.people.map((c, i) => <p key={i} className="truncate text-xs text-muted-foreground">{c.name}{c.title ? ` · ${c.title}` : ""}</p>)}
      </div> : null}
    </div>
  );
}

function Chips({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-foreground">{title}</p>
      <div className="flex flex-wrap gap-1">{items.map((x) => <span key={x} className="rounded-full bg-accent/60 px-2 py-0.5 text-[10px] text-accent-foreground">{x}</span>)}</div>
    </div>
  );
}
