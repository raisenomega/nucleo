import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { EcosistemaLauncher } from "@shared/ecosistema/EcosistemaLauncher";
import { NineDotsIcon } from "@shared/ecosistema/NineDotsIcon";
import { ECOSISTEMA_LABELS } from "@shared/ecosistema/ecosistema-apps";

// DIR-R2 · 9-puntos del ecosistema en el portal del profesional. Mismo launcher que el tenant (links externos
// OMEGA/HUB/CPA/Decretos/Legado/Directorio) pero SIN el gate COO+ (el profesional no tiene rol de tenant):
// todo profesional ve el ecosistema. I18nProvider ya es global (__root), así que useI18n funciona aquí.
export function DirectorioEcosistemaButton() {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const label = ECOSISTEMA_LABELS[locale].title;
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} title={label} aria-label={label}
        className="flex items-center rounded-lg border border-border bg-transparent p-1.5 text-foreground transition hover:bg-secondary">
        <NineDotsIcon className="h-4 w-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <EcosistemaLauncher />
        </>
      )}
    </div>
  );
}
