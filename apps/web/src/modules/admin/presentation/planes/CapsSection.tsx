import { SectionHeader } from "./SectionHeader";
import { CapCard } from "./CapCard";
import { CAPS } from "./caps.data";

// Sección 3 — Caps de uso por Agent Pack (pág. 04). Tres cards de caps + dos notas + pie.
export function CapsSection() {
  return (
    <section>
      <SectionHeader tag="04 · CAPACIDAD · USO AGENTES" />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">USO DE AGENTES IA</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">Caps de uso por Agent Pack<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">Cada pack incluye un allowance generoso de interacciones y mensajes WhatsApp. Si pasás el límite, overage automático a tarifa clara.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">{CAPS.map((c) => <CapCard key={c.name} cap={c} />)}</div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-neutral-50 p-5">
          <p className="font-bold text-neutral-900">¿Por qué caps por interactions y no por usuarios?</p>
          <p className="mt-2 text-sm text-neutral-600">Un admin que usa agentes 300 veces por mes vale como 10 choferes que usan 25. Caps por uso real son más justos y protegen de outliers sin castigar a tu equipo.</p>
        </div>
        <div className="rounded-xl bg-neutral-50 p-5">
          <p className="font-bold text-neutral-900">Sobre 100K interactions</p>
          <p className="mt-2 text-sm text-neutral-600">Automáticamente pasas a Enterprise Custom metered billing con pricing negociado por volumen. Sin interrupciones de servicio.</p>
        </div>
      </div>
      <p className="mt-6 max-w-3xl text-xs text-neutral-400">Dashboard de uso en vivo disponible en /settings/usage. Alertas proactivas al 75% y 100% del cap. Nunca te facturamos overage sin aviso previo.</p>
    </section>
  );
}
