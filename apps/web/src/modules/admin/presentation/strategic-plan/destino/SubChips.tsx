import { BookOpen, PenLine } from "lucide-react";
import type { DestinoLabels } from "../destino.labels";

export type SubView = "lectura" | "llenar";

// Sub-chips de Destino·CEO: primero Lectura (entiendes), luego Llenar campos (contestas).
export function SubChips({ view, onChange, L }: { view: SubView; onChange: (v: SubView) => void; L: DestinoLabels }) {
  const chips: { v: SubView; label: string; Icon: typeof BookOpen }[] = [
    { v: "lectura", label: L.lectura, Icon: BookOpen },
    { v: "llenar", label: L.llenar, Icon: PenLine },
  ];
  return (
    <div className="flex gap-1.5">
      {chips.map(({ v, label, Icon }) => {
        const on = view === v;
        return (
          <button key={v} type="button" onClick={() => onChange(v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground"}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        );
      })}
    </div>
  );
}
