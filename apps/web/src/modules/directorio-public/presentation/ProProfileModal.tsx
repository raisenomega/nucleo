import { useState } from "react";
import { X, Pencil } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import type { DirLang } from "@directorio-public/data/copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { PublicProfessional } from "@shared/directorio/professional.types";
import { ProfessionalDetail } from "@directorio-public/presentation/ProfessionalDetail";
import { ProProfileEditor } from "@directorio-public/presentation/ProProfileEditor";

// DIR-R5/R17 · Modal "Mi perfil" del pro. Botón "Editar perfil" alterna entre el detalle y el editor (reusa el
// formulario del onboarding precargado); al guardar, recarga la ficha (onSaved) y vuelve al detalle.
export function ProProfileModal({ lang, c, pro, onClose, onSaved }: {
  lang: DirLang; c: ProPortalCopy; pro: PublicProfessional; onClose: () => void; onSaved: () => void;
}) {
  const [edit, setEdit] = useState(false);
  const saved = () => { setEdit(false); onSaved(); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-4xl">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-base font-bold text-foreground">{c.navProfile}</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setEdit((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold text-foreground transition hover:bg-secondary">
            <Pencil className="h-3.5 w-3.5" />{edit ? c.close : c.editProfile}</button>
          <button type="button" onClick={onClose} aria-label={c.close}
            className="rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="p-4">{edit
        ? <ProProfileEditor lang={lang} c={c} avatarUrl={pro.avatarUrl} onDone={saved} onReload={onSaved} />
        : <ProfessionalDetail lang={lang} p={pro} />}</div>
    </ScreenModal>
  );
}
