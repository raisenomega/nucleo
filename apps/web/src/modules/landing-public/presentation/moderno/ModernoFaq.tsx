import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { HomeFaq } from "@landing-public/domain/landing-home.types";

// FAQ moderno: acordeón nativo (<details>) — sin estado, accesible. Mismo dato que el Clásico.
export function ModernoFaq({ faqs }: { faqs: HomeFaq[] }) {
  const { t } = useI18n();
  if (faqs.length === 0) return null;
  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <FadeInUp className="mb-8 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("faqs")}</h2>
      </FadeInUp>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <details key={i} className="group rounded-2xl border border-[color:var(--glass-border)] bg-[color:hsl(var(--lp-surface-elevated))] p-5 [&_summary]:list-none">
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-bold text-[color:hsl(var(--lp-fg))]">
              {f.question}
              <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" style={{ color: "hsl(var(--tenant-primary-hsl))" }} aria-hidden />
            </summary>
            <p className="mt-3 text-sm text-[color:hsl(var(--lp-muted))]">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
