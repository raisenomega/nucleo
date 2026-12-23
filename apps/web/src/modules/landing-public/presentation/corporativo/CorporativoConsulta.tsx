import { useState } from "react";
import { useI18n } from "@shared/i18n";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

// Barra de consulta Corporativo (adaptación del booking bar del Ritz): Servicio + Fecha deseada + "Solicitar".
// Se superpone al pie del hero (-mt). No es date-picker de hotel: funciona como entrada de solicitud → ancla a contacto.
export function CorporativoConsulta({ home }: { home: LandingHome | null }) {
  const { t } = useI18n();
  const opts = [
    ...(home?.featured_services ?? []).map((s) => s.name),
    ...(home?.featured_products ?? []).map((p) => p.name),
  ].slice(0, 12);
  const [svc, setSvc] = useState("");
  const [date, setDate] = useState("");
  const submit = (e: { preventDefault: () => void }) => { e.preventDefault(); if (typeof window !== "undefined") window.location.hash = "#contacto"; };
  const field = "border-0 border-b bg-transparent py-2 text-sm text-[color:hsl(var(--lp-fg))] focus:outline-none";
  const label = "text-[0.7rem] uppercase tracking-[0.2em] text-[color:hsl(var(--lp-muted))]";
  return (
    <section id="consulta" className="relative z-10 mx-auto -mt-16 max-w-5xl scroll-mt-24 px-6">
      <form onSubmit={submit} className="grid gap-5 border bg-[color:hsl(var(--lp-surface))] p-6 shadow-2xl sm:grid-cols-[1.6fr_1fr_auto] sm:items-end sm:gap-6"
        style={{ borderColor: "hsl(var(--lp-fg) / 0.12)" }}>
        <label className="flex flex-col gap-1">
          <span className={label}>{t("lpConsultaService")}</span>
          <select value={svc} onChange={(e) => setSvc(e.target.value)} className={field} style={{ borderColor: "hsl(var(--lp-fg) / 0.25)" }}>
            <option value="">{t("lpConsultaAny")}</option>
            {opts.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>{t("lpConsultaDate")}</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} style={{ borderColor: "hsl(var(--lp-fg) / 0.25)" }} />
        </label>
        <button type="submit" className="bg-[color:hsl(var(--tenant-primary-hsl))] px-7 py-3 text-xs uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90">
          {t("lpConsultaSubmit")}
        </button>
      </form>
    </section>
  );
}
