import { MessageSquare, BarChart3, LayoutGrid, Table, Box, Gauge, LayoutDashboard, Filter, Grid3x3, Milestone, Map, FileText, type LucideIcon } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FORMATS } from "@cognition/data/agent-formats";

const ICON: Record<string, LucideIcon> = { MessageSquare, BarChart3, LayoutGrid, Table, Box, Gauge, LayoutDashboard, Filter, Grid3x3, Milestone, Map, FileText };

// Catálogo de formatos (burbujas) del glosario. Si el agente produce artefactos (capable), el clic
// fija ese formato y abre el panel derecho; si no, queda como leyenda informativa (mismo comportamiento es/en).
export function AgentFormatList({ capable, onPick }: { capable: boolean; onPick: (kind: string) => void }) {
  const { t, locale } = useI18n();
  const en = locale === "en";
  return (
    <ul className="space-y-1 p-3">
      {FORMATS.map((f) => {
        const Icon = ICON[f.icon] ?? Box;
        const row = (
          <span className="flex items-start gap-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-foreground">{t(f.nameKey)}</span>
              <span className="block text-xs leading-relaxed text-muted-foreground">{en ? f.en : f.es}</span>
            </span>
          </span>
        );
        return (
          <li key={f.kind}>
            {capable
              ? <button type="button" onClick={() => onPick(f.kind)} className="w-full rounded-lg px-2 py-2 text-left hover:bg-secondary">{row}</button>
              : <div className="rounded-lg px-2 py-2">{row}</div>}
          </li>
        );
      })}
    </ul>
  );
}
