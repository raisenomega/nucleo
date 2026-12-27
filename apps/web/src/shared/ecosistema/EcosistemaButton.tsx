import { useState } from "react";
import { useRoleGate } from "@shared/hooks/useRoleGate";
import { useI18n } from "@shared/i18n";
import { EcosistemaLauncher } from "@shared/ecosistema/EcosistemaLauncher";
import { NineDotsIcon } from "@shared/ecosistema/NineDotsIcon";
import { ECOSISTEMA_LABELS } from "@shared/ecosistema/ecosistema-apps";

// Ícono waffle (9 puntos) del header: abre el lanzador del ecosistema Raisen.
// Visible solo para COO o superior (COO/CEO/superadmin). El grant granular a otros es rebanada 2.
export function EcosistemaButton() {
  const { canEdit } = useRoleGate();
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  if (!canEdit("coo")) return null;
  const title = ECOSISTEMA_LABELS[locale].title;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title={title} aria-label={title}
        className="flex items-center rounded-lg border border-border bg-transparent p-1.5 text-foreground transition hover:bg-secondary">
        <NineDotsIcon className="h-4 w-4" />
      </button>
      {open && <EcosistemaLauncher onClose={() => setOpen(false)} />}
    </>
  );
}
