import { useI18n } from "@shared/i18n";
import type { SegFunction } from "@forense/domain/segregation";
import type { Person } from "@forense/presentation/forense-segregation";

// FF-11d.2 · Fila de una función clave: descripción (por idioma) + selector de persona del negocio + punto de
// conflicto (rojo=crítico, ámbar=menor, verde=sin conflicto). El gate real is_ceo_or_above vive en la RPC.
export function ForenseSegFunctionRow({
  fn, personId, people, canAct, busy, severity, onAssign,
}: {
  fn: SegFunction; personId: string; people: Person[]; canAct: boolean; busy: boolean;
  severity: "critical" | "minor" | null; onAssign: (code: string, personId: string | null) => void;
}) {
  const { t, locale } = useI18n();
  const label = locale === "en" ? fn.en : fn.es;
  const dot = severity === "critical" ? "bg-rose-500" : severity === "minor" ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-2.5">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${personId ? dot : "bg-muted-foreground/30"}`} />
      <span className="text-xs font-bold text-muted-foreground">{fn.code}</span>
      <span className="text-sm text-foreground">{label}</span>
      {canAct
        ? <select value={personId} disabled={busy} onChange={(e) => onAssign(fn.code, e.target.value || null)} className="ml-auto rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground">
            <option value="">{t("forenseSegUnassigned")}</option>
            {people.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
          </select>
        : <span className="ml-auto text-xs text-muted-foreground">{people.find((p) => p.id === personId)?.name ?? t("forenseSegUnassigned")}</span>}
    </div>
  );
}
