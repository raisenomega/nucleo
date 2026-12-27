import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingHeroRow } from "@raisen-marketing/data/hero.types";

// Statement minimal: panel claro sticky con el mensaje de integraciones (QuickBooks/Zoho/Xero/Workspace/Stripe).
// Lee statement_* de marketing_hero. Si no hay copy, no renderiza (no publica texto de ejemplo).
export function MinimalStatement({ lang, hero }: { lang: Lang; hero: MarketingHeroRow | null }) {
  const es = lang === "es";
  const title = hero ? (es ? hero.statementTitleEs : hero.statementTitleEn) : "";
  const body = hero ? (es ? hero.statementBodyEs : hero.statementBodyEn) : "";
  if (!title && !body) return null;
  return (
    <section id="about" className="sticky top-0 flex min-h-[100dvh] flex-col justify-center border-t border-border bg-background px-6 py-24 sm:px-10">
      <div className="mx-auto w-full max-w-7xl">
        {title && <h2 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight text-foreground md:text-6xl">{title}</h2>}
        {body && <p className="mt-10 max-w-2xl text-xl leading-relaxed text-muted-foreground">{body}</p>}
      </div>
    </section>
  );
}
