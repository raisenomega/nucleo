import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ForenseExplainerModal } from "./ForenseExplainerModal";
import { ForenseModeButton } from "./ForenseModeButton";

// Fila de cabecera de /forense: nota honesta + "¿Qué es?" (modal comercial) + acción, todo en una línea.
// Inactivo -> botón "Activar" (a Planes). Activo -> control de modo en la MISMA fila (no una card aparte).
export function ForenseTeaser({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <p className="text-sm text-muted-foreground md:max-w-2xl">{t("forenseLine")}</p>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button type="button" onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-transparent px-4 py-2.5 text-sm font-bold text-foreground transition hover:bg-secondary">
          {t("forenseWhat")} <ChevronRight className="h-4 w-4" />
        </button>
        {active ? <ForenseModeButton /> : (
          <Link to="/planes" className="inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
            {t("forenseCta")}
          </Link>
        )}
      </div>
      {open && <ForenseExplainerModal onClose={() => setOpen(false)} />}
    </div>
  );
}
