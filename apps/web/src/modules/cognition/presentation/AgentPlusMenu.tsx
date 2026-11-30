import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus, Paperclip, MessageSquarePlus, Boxes, Puzzle, Lightbulb } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Botón "+" a la izquierda del input (estilo claude.ai). Funcionan Nuevo chat, Glosario, Adjuntar y Conectores; Skills/Drive próximamente.
export function AgentPlusMenu({ onNewChat, onAttach, onGlossary }: { onNewChat: () => void; onAttach: () => void; onGlossary: () => void }) {
  const { t, locale } = useI18n();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const item = "flex w-full items-center gap-2 px-3 py-1.5 text-left";
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} title={t("agAddTitle")}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground hover:bg-secondary">
        <Plus className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute bottom-11 left-0 z-20 w-56 rounded-lg border border-border bg-card py-1 text-sm shadow-lg">
          <button type="button" onClick={() => { setOpen(false); onNewChat(); }} className={`${item} text-foreground hover:bg-secondary`}><MessageSquarePlus className="h-4 w-4" /> {t("agNewChat")}</button>
          <button type="button" onClick={() => { setOpen(false); onGlossary(); }} className={`${item} text-foreground hover:bg-secondary`}><Lightbulb className="h-4 w-4" /> {t("agGlossary")}</button>
          <button type="button" onClick={() => { setOpen(false); onAttach(); }} className={`${item} text-foreground hover:bg-secondary`}><Paperclip className="h-4 w-4" /> {t("agAttach")}</button>
          <div className="my-1 border-t border-border" />
          <button type="button" onClick={() => { setOpen(false); void nav({ to: "/settings", search: { tab: "connectors" } }); }} className={`${item} text-foreground hover:bg-secondary`}><Boxes className="h-4 w-4" /> {locale === "es" ? "Conectores" : "Connectors"}</button>
          <span className={`${item} cursor-not-allowed text-muted-foreground opacity-60`}><Puzzle className="h-4 w-4" /> {t("agSoonSkills")}</span>
          <span className={`${item} cursor-not-allowed text-muted-foreground opacity-60`}><Boxes className="h-4 w-4" /> {t("agSoonDrive")}</span>
        </div>
      )}
    </div>
  );
}
