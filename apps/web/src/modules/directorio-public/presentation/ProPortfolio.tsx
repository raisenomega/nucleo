import { useEffect, useState } from "react";
import { listMyPortfolio, deletePortfolioItem, type PortfolioItem } from "@shared/directorio/directorio-portfolio";
import { DIR_PORTFOLIO_COPY, type DirPortfolioLang } from "@directorio-public/data/directorio-portfolio.copy";
import { ProPortfolioForm } from "./ProPortfolioForm";
import { ProPortfolioGrid } from "./ProPortfolioGrid";

// DIR-R36 · Pestaña "Portafolio" del panel del pro: subir fotos/videos de sus trabajos + ver/borrar los suyos.
export function ProPortfolio({ lang }: { lang: DirPortfolioLang }) {
  const c = DIR_PORTFOLIO_COPY[lang];
  const [rows, setRows] = useState<PortfolioItem[] | null>(null);
  const reload = () => listMyPortfolio().then(setRows).catch(() => setRows([]));
  useEffect(() => { void reload(); }, []);
  const del = async (id: string) => { await deletePortfolioItem(id); void reload(); };
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">{c.manageTitle}</h2>
        <p className="text-sm text-muted-foreground">{c.manageIntro}</p>
      </div>
      <ProPortfolioForm lang={lang} onAdded={() => void reload()} />
      <ProPortfolioGrid lang={lang} rows={rows} onDelete={del} />
    </div>
  );
}
