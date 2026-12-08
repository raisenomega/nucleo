import { Quote as QuoteIcon } from "lucide-react";
import type { Block } from "../destino.content";
import type { Mark } from "../destino.types";
import type { DestinoLabels } from "../destino.labels";
import { SourceLink } from "./SourceLink";
import { MarkBar } from "./MarkBar";

// Una lectura (un bloque): texto + ejemplo real + cita con fuente clicable + fuentes + libros, y al final el marcador.
export function BlockRead({ b, mark, onMark, exampleLead, L }: { b: Block; mark: Mark; onMark: (m: Mark) => void; exampleLead?: string | null; L: DestinoLabels }) {
  return (
    <article className="space-y-3 rounded-xl border border-border bg-card p-4">
      <h3 className="font-display text-base font-bold text-foreground">{b.title}</h3>
      <p className="text-sm font-bold text-foreground">{b.lead}</p>
      {b.list && (
        <div className="space-y-1.5 rounded-lg border border-border bg-background p-3">
          {b.list.map((it, i) => <p key={i} className="text-sm text-foreground">{it}</p>)}
        </div>
      )}
      {b.body.map((p, i) => <p key={i} className="text-sm text-muted-foreground">{p}</p>)}
      {b.quotes.map((q, i) => (
        <blockquote key={i} className="flex gap-2 rounded-lg bg-primary/5 p-3">
          <QuoteIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-bold text-foreground">"{q.text}"</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">{q.who} <SourceLink s={q.src} /></div>
          </div>
        </blockquote>
      ))}
      <div className="rounded-lg border border-border bg-background p-3 text-sm text-foreground">
        <span className="font-bold text-primary">{L.example}: </span>
        {exampleLead && <span className="font-bold text-foreground">{exampleLead} </span>}{b.example}
      </div>
      <div><div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{L.sources}</div><div className="flex flex-wrap gap-1.5">{b.sources.map((s, i) => <SourceLink key={i} s={s} />)}</div></div>
      <div><div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{L.books}</div><ul className="list-disc pl-5 text-[13px] text-muted-foreground">{b.books.map((bk, i) => <li key={i}>{bk}</li>)}</ul></div>
      <MarkBar mark={mark} onMark={onMark} L={L} />
    </article>
  );
}
