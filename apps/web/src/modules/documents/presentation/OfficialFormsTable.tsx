import { ExternalLink, Pencil, Trash2, CheckCircle2, ListTree } from "lucide-react";
import type { OfficialForm } from "@documents/domain/official-form.types";

const FREQ: Record<string, string> = { monthly: "Mensual", quarterly: "Trimestral", annual: "Anual", event: "Evento" };

type Props = { rows: OfficialForm[]; canManage: boolean; onEdit: (f: OfficialForm) => void; onDelete: (id: string) => void; onStructure: (f: OfficialForm) => void };

export function OfficialFormsTable({ rows, canManage, onEdit, onDelete, onStructure }: Props) {
  const cell = "px-3 py-2 align-top";
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs font-bold text-muted-foreground">
          <tr><th className={cell}>Formulario</th><th className={cell}>Código</th><th className={cell}>Autoridad</th>
            <th className={cell}>Frecuencia</th><th className={cell}>Fuente</th>{canManage && <th className={cell} />}</tr>
        </thead>
        <tbody>
          {rows.map((f) => (
            <tr key={f.id} className="border-t border-border">
              <td className={cell}>
                <div className="font-bold text-foreground">{f.name}</div>
                <div className="text-xs text-muted-foreground">{f.jurisdiction} · {f.category}
                  {f.fillable && <span className="ml-1 inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-3 w-3" />rellenable</span>}</div>
                {f.description && <div className="mt-1 text-xs text-muted-foreground">{f.description}</div>}
              </td>
              <td className={cell}>{f.code ?? "—"}</td>
              <td className={cell}>{f.authority ?? "—"}</td>
              <td className={cell}>{f.frequency ? (FREQ[f.frequency] ?? f.frequency) : "—"}</td>
              <td className={cell}>{f.sourceUrl
                ? <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary"><ExternalLink className="h-3.5 w-3.5" />Oficial</a>
                : "—"}</td>
              {canManage && <td className={cell}><div className="flex gap-2">
                {f.code && <button type="button" title="Estructura (líneas)" onClick={() => onStructure(f)} className="text-muted-foreground hover:text-foreground"><ListTree className="h-4 w-4" /></button>}
                <button type="button" onClick={() => onEdit(f)} className="text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => onDelete(f.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
