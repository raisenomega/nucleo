import { Quote as QuoteIcon } from "lucide-react";
import type { DomLabels } from "../dominio.labels";
import type { DomRefs } from "../dominio.refs";

// Citas reales con fuente verificable. Refuerzan POR QUÉ enfocarse en una sola esquina.
export function QuotesStrip({ L, R }: { L: DomLabels; R: DomRefs }) {
  return (
    <div>
      <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.quotesTitle}</h3>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {R.quotes.map((q) => (
          <figure key={q.who} className="rounded-xl border border-border bg-card p-3">
            <QuoteIcon className="h-4 w-4 text-primary" />
            <blockquote className="mt-1.5 text-sm text-foreground">{q.text}</blockquote>
            <figcaption className="mt-2 text-[11px] text-muted-foreground"><span className="font-bold text-foreground">{q.who}</span> · {q.src}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
