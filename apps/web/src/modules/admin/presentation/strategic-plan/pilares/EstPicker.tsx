import type { Est } from "../pilar.types";
import type { PilarLabels } from "../pilar.labels";
import { EST_DOT } from "./pilar.ui";

const OPTS: Est[] = ["coherente", "mejorar", "incoherente"];

// Control segmentado de coherencia de un pilar. Al tocar → la banda de la pirámide cambia de color en vivo.
export function EstPicker({ value, onChange, L }: { value: Est; onChange: (e: Est) => void; L: PilarLabels }) {
  const name: Record<string, string> = { coherente: L.coherente, mejorar: L.mejorar, incoherente: L.incoherente };
  return (
    <div className="flex gap-1">
      {OPTS.map((e) => {
        const on = value === e;
        return (
          <button key={e} type="button" onClick={() => onChange(e)}
            className={`inline-flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-1 text-[11px] font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground"}`}>
            <span className={`h-2 w-2 shrink-0 rounded-full ${on ? "bg-primary-foreground" : EST_DOT[e]}`} />{name[e]}
          </button>
        );
      })}
    </div>
  );
}
