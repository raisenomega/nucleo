import { useState } from "react";
import { X, Plus, Pencil, Trash2 } from "lucide-react";
import { useFormLines } from "@documents/application/useFormLines.hook";
import { supabaseFormLinesRepository } from "@documents/infrastructure/supabase-form-lines.repository";
import { FormLineForm } from "@documents/presentation/FormLineForm";
import { FormPdfImport } from "@documents/presentation/FormPdfImport";
import type { FormLine } from "@documents/domain/official-form-line.types";

type Props = { formCode: string; formName: string; onClose: () => void };

// FF-11a.1b · Editor de la ESTRUCTURA (líneas) global de una forma: lista + alta/edición/borrado + carga en
// bloque (JSON). Escribe global (sirve a todos los tenants). Solo super-admin (las RPC lo exigen).
export function FormLinesEditor({ formCode, formName, onClose }: Props) {
  const m = useFormLines(supabaseFormLinesRepository, formCode);
  const [revision, setRevision] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [edit, setEdit] = useState<FormLine | "new" | null>(null);
  const [bulk, setBulk] = useState("");
  const [msg, setMsg] = useState("");
  const rev = revision || m.lines[0]?.revision || "";
  const fy = year || m.lines[0]?.fiscalYear || new Date().getFullYear();
  const fld = "rounded-lg border border-border bg-background p-2 text-sm";
  const loadBulk = async () => {
    try {
      const rows = JSON.parse(bulk) as unknown[];
      if (!Array.isArray(rows)) { setMsg("El JSON debe ser un arreglo de líneas."); return; }
      const n = await m.bulk(rev, fy, rows); setBulk(""); setMsg(`Cargadas ${n} líneas.`);
    } catch { setMsg("JSON inválido."); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-background p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">Estructura — {formName}</h2>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input className={fld} placeholder="Revisión (ej. Rev. 06.25)" value={rev} onChange={(e) => setRevision(e.target.value)} />
          <input className={fld} type="number" placeholder="Año" value={fy} onChange={(e) => setYear(Number(e.target.value))} />
          <button type="button" onClick={() => setEdit("new")} className="ml-auto flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" />Nueva línea</button>
        </div>
        {edit && <FormLineForm initial={edit === "new" ? null : edit} formCode={formCode} revision={rev} fiscalYear={fy}
          onSave={(l) => { void m.save(l); setEdit(null); }} onCancel={() => setEdit(null)} />}
        <div className="flex-1 overflow-y-auto rounded-xl border border-border">
          {m.loading ? <p className="p-3 text-sm text-muted-foreground">…</p> : m.lines.length === 0 ? <p className="p-3 text-sm text-muted-foreground">Sin líneas. Usa "Nueva línea" o pega en bloque.</p> : (
            <ul className="divide-y divide-border text-sm">
              {m.lines.map((l) => (
                <li key={l.id} className="flex items-center gap-2 px-3 py-2">
                  <span className="min-w-14 font-mono text-xs font-bold text-muted-foreground">{l.parte}·{l.lineNo}</span>
                  <span className="flex-1 text-foreground">{l.label}</span>
                  {l.kind && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{l.kind}</span>}
                  <button type="button" onClick={() => setEdit(l)} className="text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => void m.remove(l.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <details className="rounded-xl border border-border p-3">
          <summary className="cursor-pointer text-sm font-bold text-foreground">Cargar en bloque (JSON)</summary>
          <p className="mt-1 text-xs text-muted-foreground">Arreglo de {"{ parte, line_no, label, block?, kind?, sort?, requires_aup?, requires_informativa? }"} — usa la Revisión y el Año de arriba.</p>
          <div className="mt-2"><FormPdfImport formCode={formCode} onLines={(ls) => { setBulk(JSON.stringify(ls, null, 2)); setMsg(`IA propuso ${ls.length} líneas — revisa y pulsa Cargar.`); }} /></div>
          <textarea className={`${fld} mt-2 w-full font-mono`} rows={5} placeholder='[{"parte":"1","line_no":"1(a)","label":"…","kind":"income","sort":101}]' value={bulk} onChange={(e) => setBulk(e.target.value)} />
          <div className="mt-2 flex items-center gap-3">
            <button type="button" onClick={() => void loadBulk()} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">Cargar en bloque</button>
            {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
          </div>
        </details>
      </div>
    </div>
  );
}
