import { useState } from "react";
import { Palette } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { ProQuoteStyleModal } from "./ProQuoteStyleModal";
import { STYLE_COPY } from "@directorio-public/data/pro-style.copy";

// R5b · Botón [Editar estilo] al pie del modal de cotización (extraAction de QuoteForm). Abre el editor de estilo del pro.
export function EditStyleButton() {
  const [open, setOpen] = useState(false);
  const s = STYLE_COPY[currentLang() === "en" ? "en" : "es"];
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-secondary">
        <Palette className="h-4 w-4" />{s.edit}</button>
      {open ? <ProQuoteStyleModal onClose={() => setOpen(false)} /> : null}
    </>
  );
}
