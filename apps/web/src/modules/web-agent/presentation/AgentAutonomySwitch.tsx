import { useEffect, useState } from "react";
import { ChevronDown, Mail, MessageCircle, ShieldCheck, Zap } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { useWebAgentAutonomy } from "@web-agent/application/useWebAgentAutonomy.hook";
import { supabaseWebAgentRepository } from "@web-agent/infrastructure/supabase-web-agent.repository";
import type { AutonomyChannel } from "@web-agent/domain/web-agent.types";

// Switch Supervisado/Autónomo (G.1) en el header de /web-agent. Autónomo abre la mini toolbar de canales
// (Email/WhatsApp); el chat va siempre. Guardar persiste; pasar a autónomo pide confirmación (escalada).
export function AgentAutonomySwitch() {
  const { t } = useI18n();
  const toast = useToast();
  const { autonomy, busy, save } = useWebAgentAutonomy(supabaseWebAgentRepository);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [channels, setChannels] = useState<AutonomyChannel[]>([]);
  useEffect(() => { setAuto(autonomy.mode === "autonomous"); setChannels(autonomy.channels); }, [autonomy]);
  const toggle = (c: AutonomyChannel) => setChannels((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c]);
  const onSave = async () => {
    if (auto && autonomy.mode !== "autonomous" && !window.confirm(t("waAutonomyConfirm"))) return;
    const ok = await save(auto ? "autonomous" : "supervised", channels);
    if (ok) { toast.success(t("waAutonomySaved")); setOpen(false); } else toast.error(t("saveErrorFull"));
  };
  const isAuto = autonomy.mode === "autonomous";
  const chk = "flex items-center gap-2 text-sm text-foreground";
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-bold text-foreground">
        {isAuto ? <Zap className="h-4 w-4 text-primary" /> : <ShieldCheck className="h-4 w-4 text-muted-foreground" />}
        {t(isAuto ? "waModeAutonomous" : "waModeSupervised")}
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-72 space-y-3 rounded-xl border border-border bg-card p-4 shadow-lg">
          <p className="text-xs text-muted-foreground">{t("waAutonomyHint")}</p>
          <label className={chk}><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> {t("waModeAutonomous")}</label>
          {auto && (
            <div className="space-y-2 border-t border-border pt-2">
              <p className="text-xs font-bold text-foreground">{t("waAutonomyChannels")}</p>
              <label className={chk}><input type="checkbox" checked={channels.includes("email")} onChange={() => toggle("email")} /> <Mail className="h-4 w-4" /> Email</label>
              <label className={chk}><input type="checkbox" checked={channels.includes("whatsapp")} onChange={() => toggle("whatsapp")} /> <MessageCircle className="h-4 w-4" /> WhatsApp</label>
            </div>
          )}
          <button type="button" disabled={busy} onClick={() => void onSave()}
            className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("saveBtn")}</button>
        </div>
      )}
    </div>
  );
}
