import { Scale } from "lucide-react";

// Badge SOLO-DUEÑO: veredicto del COO-Juez sobre la corrida de la Mesa (total 0-5 + verdict + gap).
const color = (t: number) => (t >= 4 ? "text-green-600" : t >= 3 ? "text-amber-600" : "text-red-600");

export function AgentBoardJudge({ raw, en }: { raw: string; en: boolean }) {
  let j: { total?: number; verdict?: string; gap?: string } | null = null;
  try { j = JSON.parse(raw); } catch { j = null; }
  if (!j || typeof j.total !== "number") return null;
  return (
    <div className="rounded-lg border border-border bg-secondary px-3 py-2 text-xs">
      <div className="flex items-center gap-1.5">
        <Scale className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-bold text-foreground">{en ? "COO quality judge" : "COO-Juez de calidad"}</span>
        <span className={`ml-auto font-bold ${color(j.total)}`}>{j.total.toFixed(1)}/5</span>
      </div>
      {j.verdict && <p className="mt-1 text-foreground">{j.verdict}</p>}
      {j.gap && <p className="mt-0.5 text-muted-foreground">{en ? "Gap" : "Brecha"}: {j.gap}</p>}
    </div>
  );
}
