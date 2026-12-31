import { useState } from "react";
import { addMyService, deleteMyService, updateMyService, RESERVE_TYPES, type ReserveType } from "@shared/directorio/directorio-services";
import { useProServices } from "./useProServices.hook";
import { ProServiceRow } from "./ProServiceRow";
import type { DirAgendaCopy } from "@directorio-public/data/directorio-agenda.copy";

// DIR-R37b · Servicios reservables: alta (nombre + duración + tipo + precio) + lista editable con borrar.
export function ProServices({ c }: { c: DirAgendaCopy }) {
  const { rows, reload } = useProServices();
  const [name, setName] = useState(""); const [dur, setDur] = useState(30);
  const [type, setType] = useState<ReserveType>("none"); const [price, setPrice] = useState<number | null>(null);
  const [err, setErr] = useState(false);
  const fld = "rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground";
  const onAdd = async () => {
    if (!name.trim()) return;
    setErr(false);
    const e = await addMyService(name.trim(), dur, type, type === "deposit" ? price : null);
    if (e) { setErr(true); return; }
    setName(""); setDur(30); setType("none"); setPrice(null); void reload();
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{c.svcIntro}</p>
      <div className="flex flex-wrap items-end gap-2 rounded-lg border border-border p-3">
        <input value={name} placeholder={c.svcNamePh} aria-label={c.svcName} onChange={(e) => setName(e.target.value)} className={`flex-1 min-w-40 ${fld}`} />
        <input type="number" min={5} step={5} value={dur} aria-label={c.svcDuration} onChange={(e) => setDur(Number(e.target.value))} className={`w-20 ${fld}`} />
        <select value={type} aria-label={c.svcType} onChange={(e) => setType(e.target.value as ReserveType)} className={fld}>
          {RESERVE_TYPES.map((v) => <option key={v} value={v}>{c.reserve[v]}</option>)}
        </select>
        {type === "deposit" && <input type="number" min={0} value={price ?? ""} aria-label={c.svcPrice} placeholder="$" onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : null)} className={`w-24 ${fld}`} />}
        <button type="button" onClick={onAdd} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">{c.svcAdd}</button>
      </div>
      {err && <p className="text-xs font-medium text-red-600">{c.svcErr}</p>}
      {rows && rows.length === 0 && <p className="text-sm text-muted-foreground">{c.svcEmpty}</p>}
      <div>
        {(rows ?? []).map((s) => (
          <ProServiceRow key={s.id} svc={s} c={c}
            onUpdate={(d, t, p) => void updateMyService(s.id, d, t, p)}
            onDelete={() => void deleteMyService(s.id).then(reload)} />
        ))}
      </div>
    </div>
  );
}
