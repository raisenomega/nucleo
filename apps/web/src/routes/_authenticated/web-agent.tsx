import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Globe, ShieldCheck, Sparkles, UserCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentIdentityCard } from "@web-agent/presentation/AgentIdentityCard";
import { AgentKnowledgeTab } from "@web-agent/presentation/AgentKnowledgeTab";
import { AgentTonesSection } from "@web-agent/presentation/AgentTonesSection";
import { AgentAutonomySwitch } from "@web-agent/presentation/AgentAutonomySwitch";
import { AgentSkillsTab } from "@web-agent/presentation/AgentSkillsTab";

export const Route = createFileRoute("/_authenticated/web-agent")({ component: WebAgentPage });

type Tab = "identity" | "knowledge" | "training" | "skills" | "security";
const TABS: { id: Tab; icon: typeof Globe; key: TranslationKey }[] = [
  { id: "identity", icon: UserCircle, key: "supAgentIdentity" },
  { id: "knowledge", icon: BookOpen, key: "supAgentKnowledge" },
  { id: "training", icon: GraduationCap, key: "supAgentTraining" },
  { id: "skills", icon: Sparkles, key: "supAgentSkills" },
  { id: "security", icon: ShieldCheck, key: "supAgentSecurity" },
];

function WebAgentPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const { session } = useSession();
  const [tab, setTab] = useState<Tab>("identity");
  if (!can("support", "view")) return <Navigate to="/dashboard" />;
  const tenantId = session?.tenantId ?? "";
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="flex items-center gap-2 font-display text-xl font-bold text-foreground md:text-3xl">
            <Globe className="h-6 w-6 text-primary" /> {t("supAgentConfig")}
          </h1>
          <p className="text-xs text-muted-foreground">{t("supAgentSubtitle")}</p>
        </div>
        <AgentAutonomySwitch />
      </div>
      <div className="flex flex-wrap gap-2 border-b border-border">
        {TABS.map((x) => (
          <button key={x.id} type="button" onClick={() => setTab(x.id)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold ${tab === x.id ? "border-b-2 border-foreground text-foreground" : "text-muted-foreground"}`}>
            <x.icon className="h-4 w-4" /> {t(x.key)}
          </button>
        ))}
      </div>
      {tab === "identity" && <AgentIdentityCard tenantId={tenantId} />}
      {tab === "knowledge" && <AgentKnowledgeTab tenantId={tenantId} />}
      {tab === "training" && <AgentTonesSection />}
      {tab === "skills" && <AgentSkillsTab />}
      {tab === "security" && (
        <div className="max-w-xl rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-foreground">{t("supAgentSecurity")}</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("supAgentSoon")}</span>
          </div>
        </div>
      )}
    </div>
  );
}
