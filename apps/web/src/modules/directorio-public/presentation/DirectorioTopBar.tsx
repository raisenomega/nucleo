import { useState } from "react";
import { Menu, BookMarked } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BibliaModal } from "@shared/biblia/BibliaModal";
import { DirectorioEcosistemaButton } from "@directorio-public/presentation/DirectorioEcosistemaButton";

// DIR-R2 · Header del portal del profesional, estilo tenant: 9-puntos (ecosistema) + Biblia. Novedades y Centro
// de Ayuda del profesional entran en R2b/R2c (el tenant usa canales de tenant que el pro todavía no tiene).
export function DirectorioTopBar({ onMenu }: { onMenu: () => void }) {
  const { t } = useI18n();
  const [biblia, setBiblia] = useState(false);
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background px-3 py-2 md:px-4">
      <button type="button" onClick={onMenu} aria-label={t("menu")} className="rounded-lg bg-secondary p-1.5 md:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <div className="flex-1" />
      <DirectorioEcosistemaButton />
      <button type="button" onClick={() => setBiblia(true)} title={t("bibliaOpen")}
        className="flex items-center gap-1.5 rounded-lg border border-border bg-transparent px-2.5 py-1.5 text-xs font-body font-semibold text-foreground">
        <BookMarked className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t("bibliaOpen")}</span>
      </button>
      {biblia && <BibliaModal onClose={() => setBiblia(false)} />}
    </header>
  );
}
