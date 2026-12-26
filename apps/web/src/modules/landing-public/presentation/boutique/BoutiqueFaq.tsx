import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { HomeFaq } from "@landing-public/domain/landing-home.types";

// FAQ Boutique (ADN normarchitects): acordeón nativo (<details>) editorial — superficie elevada, encabezado centrado
// en mayúsculas con tracking amplio, acento en hover. Mismo dato (faqs_preview). Vacío = no sale (null).
export function BoutiqueFaq({ faqs }: { faqs: HomeFaq[] }) {
  const { t } = useI18n();
  if (faqs.length === 0) return null;
  return (
    <section className="px-6 py-20 sm:px-10" style={{ background: "hsl(var(--lp-surface-elevated))" }}>
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-10 text-center text-xs uppercase tracking-[0.3em] text-[color:hsl(var(--lp-fg))]">{t("faqs")}</h2>
        <div className="space-y-px">
          {faqs.map((f, i) => (
            <details key={i} className="group border-t py-5 [&_summary]:list-none" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
              <summary className="flex cursor-pointer items-center justify-between gap-6 text-sm uppercase tracking-[0.1em] text-[color:hsl(var(--lp-fg))] transition-colors group-hover:text-[color:hsl(var(--tenant-primary-hsl))]">
                {f.question}
                <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45 text-[color:hsl(var(--lp-muted))]" aria-hidden />
              </summary>
              <p className="mt-4 text-[color:hsl(var(--lp-muted))]">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
