// DIR-6b · Sección Oportunidades del portal del pro: lista las abiertas de su categoría + postular (bolsa inversa).
import { useProOpportunities } from "@directorio-public/presentation/useProOpportunities.hook";
import { ProOpportunityCard } from "@directorio-public/presentation/ProOpportunityCard";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

export function ProOpportunities({ c }: { c: ProPortalCopy }) {
  const { rows, loading, err, reload } = useProOpportunities();
  if (loading) return <p className="text-sm text-muted-foreground">{c.loading}</p>;
  if (err) return <p className="text-sm text-destructive">{err}</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{c.oppProEmpty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => <ProOpportunityCard key={r.id} r={r} c={c} onDone={() => void reload()} />)}
    </ul>
  );
}
