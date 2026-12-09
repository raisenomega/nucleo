import { PartyPopper, Pin, PinOff, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";
import { ClimaForecast } from "@shared/support/novedades/widgets/ClimaForecast";
import { BibliaPinView } from "@shared/biblia/BibliaPinView";
import { NoticiaPinView } from "@shared/support/novedades/widgets/NoticiaPinView";
import { PaperCarousel } from "@shared/support/novedades/widgets/PaperCarousel";
import { categoriaKey } from "@shared/support/novedades/widgets/categorias";

// Espacio de la derecha: render puro de UNA portada a la vez (clima/noticia/paper/cat/biblia). Las notas
// traen su pin dentro (NoticiaPinView); el clima lo lleva en la cabecera. Clic en otra la reemplaza.
export function NovedadesStage({ sel, onClose }: { sel: string | null; onClose: () => void }) {
  const { t } = useI18n();
  const { isPinned, toggle } = useNovedadesPins();
  const biblia = sel?.startsWith("biblia:") ? sel.slice(7) : "";
  const noticia = sel?.startsWith("noticia:") ? sel : "";
  const paper = sel?.startsWith("paper:") ? sel.slice(6) : "";
  const cat = sel?.startsWith("cat:") ? sel.slice(4) : "";
  const clima = sel === "clima";
  const titleKey = clima ? "nvClima" : noticia ? "nvNews" : paper ? "nvLocalPress" : cat ? categoriaKey(cat) : "novedades";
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
        <div className="flex items-center gap-1">
          {clima && <button type="button" onClick={() => void toggle("clima")} title={t(isPinned("clima") ? "nvUnpin" : "nvPin")} aria-pressed={isPinned("clima")} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">{isPinned("clima") ? <PinOff className="h-5 w-5" /> : <Pin className="h-5 w-5" />}</button>}
          <button type="button" onClick={onClose} title={t("nvCerrar")} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {clima && <ClimaForecast />}
        {paper && <PaperCarousel paperId={paper} />}
        {cat && <PaperCarousel category={cat} />}
        {noticia && <NoticiaPinView pinKey={noticia} />}
        {biblia && <BibliaPinView refId={biblia} />}
      </div>
    </div>
  );
}
