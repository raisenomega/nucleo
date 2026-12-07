import { useI18n } from "@shared/i18n";
import { MESA_LABEL, MESA_LABEL_EN, type AgentMesa, type CatalogAgent } from "@cognition/domain/agent-catalog.types";

// Lista de agentes activos del tenant + subtotal mensual (opcional). El subtotal se oculta en cuentas
// 'platform' (cubiertas por la plataforma, sin cobro). Solo lectura, identidad núcleo.
export function ActiveAgentsList({ mine, total, loading, showSubtotal }: {
  mine: readonly CatalogAgent[]; total: number; loading: boolean; showSubtotal: boolean;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const label = (m: AgentMesa) => (en ? MESA_LABEL_EN : MESA_LABEL)[m];
  return (
    <>
      <p className="mt-6 text-sm font-bold text-neutral-500">{en ? "Active agents" : "Agentes activos"}</p>
      {loading
        ? <p className="mt-2 text-sm text-neutral-500">{en ? "Loading…" : "Cargando…"}</p>
        : mine.length === 0
          ? <div className="mt-2 rounded-2xl bg-neutral-50 p-10 text-center ring-1 ring-neutral-200"><p className="text-sm font-bold text-neutral-800">{en ? "No active agents yet" : "Aún sin agentes activos"}</p></div>
          : <>
              <ul className="mt-2 divide-y rounded-2xl ring-1 ring-neutral-200">
                {mine.map((a) => (
                  <li key={a.code} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-neutral-900">{en ? a.nameEn : a.name}</p>
                      <p className="truncate text-xs text-neutral-500">{label(a.mesa)}</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-neutral-900">${a.pricingMonthly}<span className="text-xs font-normal text-neutral-400">/mes</span></p>
                  </li>
                ))}
              </ul>
              {showSubtotal && (
                <div className="mt-4 flex items-center justify-between px-5">
                  <span className="text-sm font-bold text-neutral-500">{en ? "Agents subtotal" : "Subtotal agentes"}</span>
                  <span className="text-lg font-bold text-neutral-900">${total}<span className="text-xs font-normal text-neutral-400">/mes</span></span>
                </div>
              )}
            </>}
    </>
  );
}
