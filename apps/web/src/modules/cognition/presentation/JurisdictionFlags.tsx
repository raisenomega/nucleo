import { Globe } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { jurisdictionFor } from "@cognition/domain/agent-personas";

const NAME: Record<string, string> = { pr: "Puerto Rico", us: "EE. UU.", global: "Global" };

// "Jurisdicción": banderas (SVG en /public/flags) de los países donde el agente opera; Global = globo.
export function JurisdictionFlags({ code, label = true }: { code: string; label?: boolean }) {
  const { locale } = useI18n();
  const codes = jurisdictionFor(code);
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      {label && <span>{locale === "en" ? "Jurisdiction" : "Jurisdicción"}:</span>}
      <span className="flex items-center gap-1">
        {codes.map((c) => c === "global"
          ? <Globe key={c} className="h-3.5 w-3.5" aria-label="Global" />
          : <img key={c} src={`/flags/${c}.svg`} alt={NAME[c] ?? c} title={NAME[c] ?? c} className="h-3 w-[18px] rounded-sm border border-border object-cover" />)}
      </span>
    </span>
  );
}
