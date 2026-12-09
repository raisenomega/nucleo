import { Newspaper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useCountry } from "@shared/support/novedades/widgets/useCountry.hook";
import { periodicosFor } from "@shared/support/novedades/widgets/periodicos";

// Prensa local: los 4 principales periódicos del país del tenant (PR por defecto). Esqueleto nombrado;
// el feed en vivo de cada uno llega después. Mismo estilo de miniatura que las categorías.
export function PeriodicosGrid() {
  const { t } = useI18n();
  const papers = periodicosFor(useCountry());
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground"><Newspaper className="h-3.5 w-3.5" />{t("nvLocalPress")}</p>
      <div className="grid grid-cols-2 gap-2">
        {papers.map((p) => (
          <div key={p.name} className="flex h-20 flex-col items-center justify-center gap-1 rounded-xl border border-border bg-secondary p-2 text-center">
            <span className="line-clamp-2 text-xs font-bold text-foreground">{p.name}</span>
            <span className="text-[10px] text-muted-foreground">{t("nvSoon")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
