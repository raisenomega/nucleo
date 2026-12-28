import { Link } from "@tanstack/react-router";
import { formatCurrency } from "@shared/lib/format";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { useMyDeals } from "@directorio-public/presentation/useMyDeals.hook";

// DIR-4b · Sección "Trabajos adjudicados" del tenant: lista deals → abre la sala (/directorio/sala/$dealId).
const H = "mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground";
export function TenantDeals({ lang }: { lang: RoomLang }) {
  const c = DIR_ROOM_COPY[lang];
  const { rows, loading } = useMyDeals();
  if (loading || rows.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className={H}>{c.deals}</h2>
      <ul className="space-y-2">
        {rows.map((d) => (
          <li key={d.id}>
            <Link to="/directorio/sala/$dealId" params={{ dealId: d.id }} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 transition hover:border-primary">
              <span className="min-w-0"><span className="block truncate font-bold text-foreground">{d.serviceType}</span><span className="block truncate text-sm text-muted-foreground">{d.professionalName}</span></span>
              <span className="flex shrink-0 items-center gap-2 text-sm"><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{c.stage[d.stage] ?? d.stage}</span><span className="font-bold text-foreground">{formatCurrency(d.agreedPrice)}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
