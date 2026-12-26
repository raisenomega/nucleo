import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { HomeFaq } from "@landing-public/domain/landing-home.types";

// FAQ Minimal (ADN olsonkundig): acordeón nativo (<details>) monocromo, tipografía grande en mayúsculas, sin tarjetas
// ni sombras — solo líneas. Mismo dato (faqs_preview) que los demás estilos. Vacío = no sale (null).
export function MinimalFaq({ faqs }: { faqs: HomeFaq[] }) {
  const { t } = useI18n();
  if (faqs.length === 0) return null;
  return (
    <section className="mx-auto max-w-4xl px-6 py-24 sm:px-10" style={{ background: "hsl(var(--lp-surface))" }}>
      <h2 className="mb-10 text-4xl font-bold uppercase tracking-tight text-[color:hsl(var(--lp-fg))] md:text-6xl">{t("faqs")}</h2>
      <div className="divide-y" style={{ borderColor: "hsl(var(--lp-fg) / 0.12)" }}>
        {faqs.map((f, i) => (
          <details key={i} className="group border-t py-5 [&_summary]:list-none" style={{ borderColor: "hsl(var(--lp-fg) / 0.12)" }}>
            <summary className="flex cursor-pointer items-center justify-between gap-6 text-lg font-medium uppercase tracking-tight text-[color:hsl(var(--lp-fg))]">
              {f.question}
              <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45 text-[color:hsl(var(--lp-muted))]" aria-hidden />
            </summary>
            <p className="mt-4 max-w-2xl text-[color:hsl(var(--lp-muted))]">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
