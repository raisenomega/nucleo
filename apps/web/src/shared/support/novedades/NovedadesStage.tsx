import { PartyPopper, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ClimaForecast } from "@shared/support/novedades/widgets/ClimaForecast";
import { BibliaPinView } from "@shared/biblia/BibliaPinView";
import { NoticiaPinView } from "@shared/support/novedades/widgets/NoticiaPinView";
import { PaperCarousel } from "@shared/support/novedades/widgets/PaperCarousel";
import { categoriaKey } from "@shared/support/novedades/widgets/categorias";

// Centro de Novedades: render puro de UNA portada a la vez. Marco con [x] para cerrar/quitar del centro.
// Sin selección → estado vacío. Clic en otra portada la reemplaza (nunca dos a la vez).
export function NovedadesStage({ sel, onClose }: { sel: string | null; onClose: () => void }) {
  const { t } = useI18n();
  const biblia = sel?.startsWith("biblia:") ? sel.slice(7) : "";
  const noticia = sel?.startsWith("noticia:") ? sel : "";
  const paper = sel?.startsWith("paper:") ? sel.slice(6) : "";
  const cat = sel?.startsWith("cat:") ? sel.slice(4) : "";
  const titleKey = sel === "clima" ? "nvClima" : noticia ? "nvNews" : paper ? "nvLocalPress" : cat ? categoriaKey(cat) : "novedades";
  if (!sel) return (
    <div className="m-auto max-w-sm p-6 text-center">
      <PartyPopper className="mx-auto mb-3 h-8 w-8 text-accent" />
      <p className="text-sm text-muted-foreground">{t("nvStageEmpty")}</p>
    </div>
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-2">
        <h3 className="font-display text-sm font-bold text-foreground">{biblia || t(titleKey)}</h3>
        <button type="button" onClick={onClose} title={t("nvCerrar")} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-5 w-5" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {sel === "clima" && <ClimaForecast />}
        {paper && <PaperCarousel paperId={paper} />}
        {cat && <PaperCarousel category={cat} />}
        {noticia && <NoticiaPinView pinKey={noticia} />}
        {biblia && <BibliaPinView refId={biblia} />}
      </div>
    </div>
  );
}
