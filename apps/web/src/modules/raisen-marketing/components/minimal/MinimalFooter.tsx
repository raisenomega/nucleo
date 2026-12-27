import { useMarketingFooter } from "@raisen-marketing/hooks/useMarketingFooter";
import { useMarketingFooterSocials } from "@raisen-marketing/hooks/useMarketingFooterSocials";
import { useMarketingLegalLinks } from "@raisen-marketing/hooks/useMarketingLegalLinks";
import { FOOTER_FALLBACK } from "@raisen-marketing/data/footer-fallback";
import { LEGAL_LINKS_FALLBACK } from "@raisen-marketing/data/legal-fallback";
import { ArrowUpRight } from "lucide-react";
import { socialIcon } from "@raisen-marketing/components/social-icons";
import { safeHref } from "@shared/lib/safe-href";
import type { Lang } from "@raisen-marketing/data/copy";

// Footer minimal sticky-reveal (ADN olsonkundig): punto de conversión. CTA "Solicita demo" (gold, sin burbuja)
// que abre el modal de leads + redes + FAQ + contacto + legal (DB). Único dorado del sitio: .dev + este CTA.
export function MinimalFooter({ lang, onDemo }: { lang: Lang; onDemo: () => void }) {
  const es = lang === "es";
  const f = useMarketingFooter() ?? FOOTER_FALLBACK;
  const legal = useMarketingLegalLinks() ?? LEGAL_LINKS_FALLBACK;
  const socials = useMarketingFooterSocials();
  const year = new Date().getFullYear();
  const link = "transition-colors hover:text-foreground";
  return (
    <footer id="site-footer" className="sticky bottom-0 z-0 flex min-h-[100dvh] flex-col justify-between bg-card px-6 py-16 sm:px-10">
      <span className="text-5xl font-bold uppercase tracking-tight text-foreground md:text-8xl">NÚCLEO</span>
      <div className="grid gap-12 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{es ? "¿Listo para ver NÚCLEO en tu negocio?" : "Ready to see NÚCLEO in your business?"}</h3>
          <p className="mt-3 max-w-md text-lg text-muted-foreground">{es ? "Déjanos tus datos y coordinamos una demo." : "Leave your details and we'll set up a demo."}</p>
          <button type="button" onClick={onDemo} className="mt-6 inline-flex items-center gap-2 border-b-2 pb-1 text-lg font-semibold transition-opacity hover:opacity-70" style={{ color: "var(--rm-gold)", borderColor: "var(--rm-gold)" }}>{es ? "Solicita demo" : "Request a demo"}<ArrowUpRight size={20} /></button>
        </div>
        <div className="flex flex-col items-start gap-6 md:items-end">
          {socials.length > 0 && (
            <div className="flex items-center gap-4">
              {socials.map((s) => {
                const Icon = socialIcon(s.iconName, s.platform);
                return <a key={s.id} href={safeHref(s.url)} target="_blank" rel="noopener noreferrer" aria-label={s.platform} className={`text-muted-foreground ${link}`}><Icon size={20} /></a>;
              })}
            </div>
          )}
          <a href="/preguntas-frecuentes" className={`border-b border-current pb-0.5 text-sm font-medium text-foreground transition-opacity hover:opacity-70`}>{es ? "Preguntas y respuestas frecuentes" : "Frequently asked questions"}</a>
          <div className="flex flex-col gap-2 md:items-end">
            {f.contactPhone && <a href={`tel:${f.contactPhone.replace(/\s/g, "")}`} className={`text-base text-muted-foreground ${link}`}>{f.contactPhone}</a>}
            {f.contactEmail && <a href={`mailto:${f.contactEmail}`} className={`text-base text-muted-foreground ${link}`}>{f.contactEmail}</a>}
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs uppercase tracking-[0.12em] text-muted-foreground md:justify-end">
            {legal.map((l) => <a key={l.slug} href={`/legal/${l.slug}`} className={link}>{es ? l.titleEs : l.titleEn}</a>)}
          </div>
          <span className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">RAISEN<span style={{ color: "var(--rm-gold)" }}>.dev</span></span>
          <span className="text-xs uppercase tracking-[0.12em] text-muted-foreground">© {year} RAISEN.dev · Puerto Rico</span>
        </div>
      </div>
    </footer>
  );
}
