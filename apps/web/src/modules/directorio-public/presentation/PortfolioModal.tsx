import { Images } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { DIR_PORTFOLIO_COPY, type DirPortfolioLang } from "@directorio-public/data/directorio-portfolio.copy";
import { usePortfolio } from "./usePortfolio.hook";
import { PortfolioCarousel } from "./PortfolioCarousel";

// DIR-R36 · Visor del portafolio del tenant: modal (sobre el de la ficha) con el carrusel comercial del pro.
export function PortfolioModal({ lang, slug, onClose }: { lang: DirPortfolioLang; slug: string; onClose: () => void }) {
  const c = DIR_PORTFOLIO_COPY[lang];
  const rows = usePortfolio(slug);
  return (
    <CenteredModal title={c.viewerTitle} onClose={onClose} closeLabel={c.close} widthClass="max-w-2xl"
      icon={<Images className="h-4 w-4 text-primary" />}>
      {rows === null ? <p className="text-sm text-muted-foreground">{c.loading}</p>
        : rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.viewerEmpty}</p>
        : <PortfolioCarousel items={rows} lang={lang} />}
    </CenteredModal>
  );
}
