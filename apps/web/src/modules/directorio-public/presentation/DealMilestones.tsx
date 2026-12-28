import { useState } from "react";
import { Check, Circle, Plus } from "lucide-react";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { useDealMilestones } from "@directorio-public/presentation/useDealMilestones.hook";

// DIR-4d · Hitos de la sala: checklist compartido (cualquier parte agrega / alterna hecho) + fecha opcional.
export function DealMilestones({ lang, dealId }: { lang: RoomLang; dealId: string }) {
  const c = DIR_ROOM_COPY[lang];
  const { rows, loading, busy, add, toggle } = useDealMilestones(dealId);
  const [name, setName] = useState("");
  const [due, setDue] = useState("");
  const submit = () => {
    const n = name.trim();
    if (!n) return;
    void add(n, due || null).then((err) => { if (!err) { setName(""); setDue(""); } });
  };
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.milestones}</h2>
      <div className="rounded-xl border border-border bg-card p-3">
        {loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
          : rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.msEmpty}</p>
          : (
            <ul className="space-y-1">
              {rows.map((m) => {
                const done = m.status === "done";
                return (
                  <li key={m.id} className="flex items-center gap-3 py-1">
                    <button type="button" onClick={() => void toggle(m.id)} aria-label={done ? c.msDone : c.msPending} className="shrink-0">
                      {done ? <Check className="h-5 w-5 text-green-600" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                    </button>
                    <span className={`flex-1 text-sm ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>{m.name}</span>
                    {m.dueDate && <span className="shrink-0 text-xs text-muted-foreground">{m.dueDate}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.msName} className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label={c.msDue} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
          <button type="submit" disabled={busy || !name.trim()} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><Plus className="h-4 w-4" />{c.msAdd}</button>
        </form>
      </div>
    </section>
  );
}
