import { useState } from "react";
import { useRoleGate } from "@shared/hooks/useRoleGate";
import { useI18n } from "@shared/i18n";
import { EcosistemaLauncher } from "@shared/ecosistema/EcosistemaLauncher";
import { NineDotsIcon } from "@shared/ecosistema/NineDotsIcon";
import { ECOSISTEMA_LABELS } from "@shared/ecosistema/ecosistema-apps";

// Ícono de 9 puntos (estilo Google Apps) en el header: abre el panel del ecosistema Raisen, anclado
// bajo el ícono. Visible solo para COO o superior (COO/CEO/superadmin). El grant granular es rebanada 2.
export function EcosistemaButton() {
  const { canEdit } = useRoleGate();
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  if (!canEdit("coo")) return null;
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
