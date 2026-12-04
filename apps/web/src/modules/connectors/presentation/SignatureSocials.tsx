import { useState } from "react";
import { Plus, Pencil, Trash2, Check } from "lucide-react";
import { NET_OPTIONS } from "@connectors/application/signature-socials";
import type { Social } from "@connectors/application/signature-template";

const inp = "w-full rounded-lg border border-border bg-background p-2 text-sm text-foreground";
const ico = "shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary";

// R7c: cada red añadida se asienta como fila (red + url) con acciones editar / eliminar; "Agregar" abre una fila nueva.
export function SignatureSocials({ socials, onChange, es }: { socials: Social[]; onChange: (s: Social[]) => void; es: boolean }) {
  const [editing, setEditing] = useState<number | null>(null);
  const set = (i: number, k: "label" | "url", v: string) => onChange(socials.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const del = (i: number) => { onChange(socials.filter((_, j) => j !== i)); setEditing(null); };
  const add = () => { setEditing(socials.length); onChange([...socials, { label: "", url: "" }]); };
  return (
    <div className="space-y-2">
      <span className="text-xs font-bold text-muted-foreground">{es ? "Agrega tus redes sociales" : "Add your social networks"}</span>
      {socials.map((s, i) => (editing === i ? (
        <div key={i} className="flex items-center gap-2">
          <select value={s.label} onChange={(e) => set(i, "label", e.target.value)} className={`${inp} max-w-[9rem]`}>
            <option value="">{es ? "Elegí una red" : "Pick a network"}</option>
            {NET_OPTIONS.map((n) => <option key={n.key} value={n.key}>{n.label}</option>)}
          </select>
          <input value={s.url} onChange={(e) => set(i, "url", e.target.value)} placeholder="https://…" className={inp} />
          <button type="button" onClick={() => setEditing(null)} disabled={!s.label || !s.url.trim()} aria-label={es ? "Listo" : "Done"} className={`${ico} disabled:opacity-40`}><Check className="h-4 w-4" /></button>
        </div>
      ) : (
        <div key={i} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
          <span className="text-sm font-bold text-foreground">{s.label || (es ? "Red" : "Network")}</span>
          <span className="flex-1 truncate text-xs text-muted-foreground">{s.url}</span>
          <button type="button" onClick={() => setEditing(i)} aria-label={es ? "Editar" : "Edit"} className={ico}><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => del(i)} aria-label={es ? "Eliminar" : "Delete"} className={ico}><Trash2 className="h-4 w-4" /></button>
        </div>
      )))}
      <button type="button" onClick={add} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-muted-foreground hover:bg-secondary"><Plus className="h-4 w-4" />{es ? "Agregar" : "Add"}</button>
    </div>
  );
}
