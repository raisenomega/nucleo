import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { HomeFaq } from "@landing-public/domain/landing-home.types";

// FAQ Corporativo (ADN Ritz): acordeón con las preguntas frecuentes reales del tenant. Se oculta si no hay.
export function CorporativoFaq({ items }: { items: HomeFaq[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(-1);
  if (!items.length) return null;
  return (
    <section className="scroll-mt-24 border-t px-6 py-24 sm:px-10" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center font-serif text-3xl tracking-wide text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpCorpFaq")}</h2>
        <div className="mt-12">
          {items.map((f, k) => (
            <div key={k} style={{ borderBottom: "1px solid hsl(var(--lp-fg) / 0.12)" }}>
              <button type="button" onClick={() => setOpen(open === k ? -1 : k)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg text-[color:hsl(var(--lp-fg))]">
                {f.question}
                {open === k ? <Minus className="h-5 w-5 shrink-0" aria-hidden /> : <Plus className="h-5 w-5 shrink-0" aria-hidden />}
              </button>
              {open === k && <p className="pb-6 text-[color:hsl(var(--lp-muted))]">{f.answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
