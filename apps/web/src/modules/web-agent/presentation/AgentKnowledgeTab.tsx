import { useState } from "react";
import { BookOpen, FileText, Image, Link } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { AgentInstructionsSection } from "@web-agent/presentation/AgentInstructionsSection";
import { AgentPhotosSection } from "@web-agent/presentation/AgentPhotosSection";
import { AgentDocsSection } from "@web-agent/presentation/AgentDocsSection";
import { AgentLinksSection } from "@web-agent/presentation/AgentLinksSection";

type K = "instructions" | "photos" | "docs" | "links";
const CHIPS: { id: K; icon: typeof BookOpen; key: TranslationKey }[] = [
  { id: "instructions", icon: BookOpen, key: "supAgentInstructions" },
  { id: "photos", icon: Image, key: "supAgentPhotos" },
  { id: "docs", icon: FileText, key: "supAgentDocs" },
  { id: "links", icon: Link, key: "supAgentLinks" },
];

// Base de conocimiento por CHIPS (no secciones apiladas): cada chip muestra solo su componente.
export function AgentKnowledgeTab({ tenantId }: { tenantId: string }) {
  const { t } = useI18n();
  const [chip, setChip] = useState<K>("instructions");
  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <button key={c.id} type="button" onClick={() => setChip(c.id)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${chip === c.id ? "bg-foreground text-background" : "bg-secondary text-foreground"}`}>
            <c.icon className="h-3.5 w-3.5" /> {t(c.key)}
          </button>
        ))}
      </div>
      {chip === "instructions" && <AgentInstructionsSection />}
      {chip === "photos" && <AgentPhotosSection tenantId={tenantId} />}
      {chip === "docs" && <AgentDocsSection tenantId={tenantId} />}
      {chip === "links" && <AgentLinksSection />}
    </div>
  );
}
