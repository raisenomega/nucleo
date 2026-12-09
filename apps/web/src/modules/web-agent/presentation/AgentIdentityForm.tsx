import { useEffect, useState } from "react";
import { UserCircle, Upload, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useWebAgentIdentity } from "@web-agent/application/useWebAgentIdentity.hook";
import { supabaseWebAgentRepository } from "@web-agent/infrastructure/supabase-web-agent.repository";

export function AgentIdentityForm({ tenantId }: { tenantId: string }) {
  const { t } = useI18n();
  const m = useWebAgentIdentity(supabaseWebAgentRepository, tenantId);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setName(m.identity.displayName); }, [m.identity.displayName]);
  const pick = (f: File | null) => { setFile(f); setPreview(f ? URL.createObjectURL(f) : null); setSaved(false); };
  const submit = async () => { const ok = await m.save(name, file, t); if (ok) { setSaved(true); setFile(null); setPreview(null); } };
  const img = preview ?? m.identity.avatarUrl;
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <h3 className="mb-3 text-sm font-bold text-foreground">{t("supAgentIdentity")}</h3>
      <div className="flex items-center gap-4">
        {img
          ? <img src={img} alt={t("supAgentPhoto")} className="h-16 w-16 rounded-full object-cover" />
          : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary"><UserCircle className="h-8 w-8 text-muted-foreground" /></div>}
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-secondary">
          <Upload className="h-4 w-4" /> {t("supAgentPhoto")}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        </label>
      </div>
      <label className="mt-4 block text-xs font-medium text-muted-foreground">{t("supAgentName")}</label>
      <input value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} placeholder={t("supAgentNamePh")}
        className="mt-1 w-full rounded-lg border border-border bg-card p-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
      {m.error && <p className="mt-2 text-xs text-destructive">{m.error}</p>}
      <div className="mt-3 flex items-center gap-2">
        <button type="button" disabled={m.busy} onClick={() => void submit()}
          className="rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("saveBtn")}</button>
        {saved && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Check className="h-3.5 w-3.5" /> {t("saveSuccess")}</span>}
      </div>
    </div>
  );
}
