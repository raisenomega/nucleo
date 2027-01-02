import { useMarketingFooter } from "@raisen-marketing/hooks/useMarketingFooter";
import { useMarketingFooterSocials } from "@raisen-marketing/hooks/useMarketingFooterSocials";
import { useMarketingLegalLinks } from "@raisen-marketing/hooks/useMarketingLegalLinks";
import { FOOTER_FALLBACK } from "@raisen-marketing/data/footer-fallback";
import { LEGAL_LINKS_FALLBACK } from "@raisen-marketing/data/legal-fallback";
import { ArrowUpRight } from "lucide-react";
import { socialIcon } from "@raisen-marketing/components/social-icons";
import { safeHref } from "@shared/lib/safe-href";
import { DIRECTORIO_URL } from "@shared/directorio/directorio.constants";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingTheme } from "@raisen-marketing/hooks/useMarketingTheme";

// Footer minimal sticky-reveal (ADN olsonkundig): logo OFICIAL grande (por tema) + CTA "Solicita demo" (gold)
// + redes/FAQ/contacto (hover dorado) + una sola línea al fondo con copyright + legales (DB, hover dorado).
export function MinimalFooter({ lang, theme, onDemo }: { lang: Lang; theme: MarketingTheme; onDemo: () => void }) {
  const es = lang === "es";
  const f = useMarketingFooter() ?? FOOTER_FALLBACK;
  const legal = useMarketingLegalLinks() ?? LEGAL_LINKS_FALLBACK;
  const socials = useMarketingFooterSocials();
  const year = new Date().getFullYear();
  const logo = theme === "dark" ? "/icons/nucleo-logo-dark.svg" : "/icons/nucleo-logo.svg";
  const copy = es ? "NÚCLEO. Es una plataforma del Ecosistema Raisen.dev. Todos los derechos reservados." : "NÚCLEO. A platform of the Raisen.dev Ecosystem. All rights reserved.";
  return (
    <footer id="site-footer" className="sticky bottom-0 z-0 flex min-h-[100dvh] flex-col justify-between bg-card px-6 py-16 sm:px-10">
      <img id="footer-logo" src={logo} alt="NÚCLEO" className="h-24 w-auto self-start md:h-36" />
      <div>
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr]">
          <div>
            <h3 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{es ? "¿Listo para ver NÚCLEO en tu negocio?" : "Ready to see NÚCLEO in your business?"}</h3>
            <p className="mt-3 max-w-md text-lg text-muted-foreground">{es ? "Déjanos tus datos y coordinamos una demo." : "Leave your details and we'll set up a demo."}</p>
            <button type="button" onClick={onDemo} className="mt-6 inline-flex items-center gap-2 border-b-2 pb-1 text-lg font-semibold transition-opacity hover:opacity-70" style={{ color: "var(--rm-gold)", borderColor: "var(--rm-gold)" }}>{es ? "Solicita demo" : "Request a demo"}<ArrowUpRight size={20} /></button>
            <a href="/preguntas-frecuentes" className="rm-hover-gold mt-7 block w-fit border-b border-current pb-0.5 text-sm font-medium text-foreground">{es ? "Preguntas y respuestas frecuentes" : "Frequently asked questions"}</a>
            <a href={DIRECTORIO_URL} className="rm-hover-gold mt-3 flex w-fit items-center gap-1 border-b border-current pb-0.5 text-sm font-medium text-foreground">{es ? "Únete gratis a nuestro DIRECTORIO" : "Join our DIRECTORY for free"}<ArrowUpRight size={16} /></a>
          </div>
          <div className="flex flex-col items-start gap-6 md:items-end">
            <span className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">RAISEN<span style={{ color: "var(--rm-gold)" }}>.dev</span></span>
            {f.contactEmail && <a href={`mailto:${f.contactEmail}`} className="rm-hover-gold text-base text-muted-foreground">{f.contactEmail}</a>}
            {socials.length > 0 && (
              <div className="flex items-center gap-4">
                {socials.map((s) => {
                  const Icon = socialIcon(s.iconName, s.platform);
                  return <a key={s.id} href={safeHref(s.url)} target="_blank" rel="noopener noreferrer" aria-label={s.platform} className="rm-hover-gold text-muted-foreground"><Icon size={20} /></a>;
                })}
              </div>
            )}
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-6 text-xs uppercase tracking-[0.12em] text-muted-foreground">
          <span>© {year} {copy}</span>
          {legal.map((l) => <a key={l.slug} href={`/legal/${l.slug}`} className="rm-hover-gold">{es ? l.titleEs : l.titleEn}</a>)}
        </div>
      </div>
    </footer>
  );
}
