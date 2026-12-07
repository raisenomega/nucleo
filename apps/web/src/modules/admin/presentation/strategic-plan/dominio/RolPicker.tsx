import type { Rol } from "../dominio.types";
import type { DomLabels } from "../dominio.labels";
import { ROL_DOT } from "./rol.ui";

const OPTS: Rol[] = ["dominar", "mantener", "sacrificar"];

// Control segmentado para asignar el rol de una variable. Al tocar, patch → el triángulo se actualiza en vivo.
export function RolPicker({ label, disc, value, onChange, L, help }: {
  label: string; disc: string; value: Rol; onChange: (r: Rol) => void; L: DomLabels; help?: string;
}) {
  const name: Record<string, string> = { dominar: L.dominar, mantener: L.mantener, sacrificar: L.sacrificar };
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="mb-2 leading-tight">
        <span className="font-display text-sm font-bold text-foreground">{label}</span>
        <span className="ml-1.5 text-[11px] text-muted-foreground">{disc}</span>
      </div>
      <div className="flex gap-1.5">
        {OPTS.map((r) => {
          const on = value === r;
          return (
            <button key={r} type="button" onClick={() => onChange(r)}
              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-xs font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground"}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${on ? "bg-primary-foreground" : ROL_DOT[r]}`} />{name[r]}
            </button>
          );
        })}
      </div>
      {help && <p className="mt-1.5 text-[11px] text-muted-foreground">{help}</p>}
    </div>
  );
}
