import { useState } from "react";
import { Trash2 } from "lucide-react";
import { addBlock, deleteBlock } from "@shared/directorio/directorio-agenda";
import { useProBlocks } from "./useProBlocks.hook";
import type { DirAgendaCopy } from "@directorio-public/data/directorio-agenda.copy";

const fmt = (iso: string) => { try { return new Date(iso).toLocaleString(); } catch { return iso; } };

// DIR-R37a · Bloqueos: alta (rango datetime-local + motivo + día completo) + lista con borrar.
export function ProBlocks({ c }: { c: DirAgendaCopy }) {
  const { rows, reload } = useProBlocks();
  const [start, setStart] = useState(""); const [end, setEnd] = useState("");
  const [reason, setReason] = useState(""); const [full, setFull] = useState(false);
  const [err, setErr] = useState(false);
  const inp = "rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground";
  const onAdd = async () => {
    if (!start || !end) return;
    setErr(false);
    const e = await addBlock(new Date(start).toISOString(), new Date(end).toISOString(), reason, full);
    if (e) { setErr(true); return; }
    setStart(""); setEnd(""); setReason(""); setFull(false); void reload();
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{c.blocksIntro}</p>
      <div className="flex flex-wrap items-end gap-2 rounded-lg border border-border p-3">
        <label className="text-xs text-muted-foreground">{c.blkStart}<input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className={`block ${inp}`} /></label>
        <label className="text-xs text-muted-foreground">{c.blkEnd}<input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className={`block ${inp}`} /></label>
        <input value={reason} placeholder={c.blkReason} onChange={(e) => setReason(e.target.value)} className={inp} />
        <label className="flex items-center gap-1 text-xs text-foreground"><input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} />{c.blkFullDay}</label>
        <button type="button" onClick={onAdd} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">{c.blkAdd}</button>
      </div>
      {err && <p className="text-xs font-medium text-red-600">{c.blkErr}</p>}
      {rows && rows.length === 0 && <p className="text-sm text-muted-foreground">{c.blkEmpty}</p>}
      <ul className="space-y-1.5">
        {(rows ?? []).map((b) => (
          <li key={b.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
            <span className="text-foreground">{fmt(b.startsAt)} – {fmt(b.endsAt)}{b.reason ? ` · ${b.reason}` : ""}</span>
            <button type="button" onClick={() => void deleteBlock(b.id).then(reload)} aria-label={c.blkDelete} className="text-muted-foreground hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
