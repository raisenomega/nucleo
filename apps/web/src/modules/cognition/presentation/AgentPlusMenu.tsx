import { useState } from "react";
import { Plus, Paperclip, MessageSquarePlus, Boxes, Puzzle, Lightbulb } from "lucide-react";

// Botón "+" a la izquierda del input (estilo claude.ai). Funcionan Nuevo chat, Glosario y Adjuntar; el resto, próximamente.
export function AgentPlusMenu({ onNewChat, onAttach, onGlossary }: { onNewChat: () => void; onAttach: () => void; onGlossary: () => void }) {
  const [open, setOpen] = useState(false);
  const item = "flex w-full items-center gap-2 px-3 py-1.5 text-left";
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} title="Agregar"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground hover:bg-secondary">
        <Plus className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute bottom-11 left-0 z-20 w-56 rounded-lg border border-border bg-card py-1 text-sm shadow-lg">
          <button type="button" onClick={() => { setOpen(false); onNewChat(); }} className={`${item} text-foreground hover:bg-secondary`}><MessageSquarePlus className="h-4 w-4" /> Nuevo chat</button>
          <button type="button" onClick={() => { setOpen(false); onGlossary(); }} className={`${item} text-foreground hover:bg-secondary`}><Lightbulb className="h-4 w-4" /> Glosario de preguntas</button>
          <button type="button" onClick={() => { setOpen(false); onAttach(); }} className={`${item} text-foreground hover:bg-secondary`}><Paperclip className="h-4 w-4" /> Adjuntar documento</button>
          <div className="my-1 border-t border-border" />
          <span className={`${item} cursor-not-allowed text-muted-foreground opacity-60`}><Boxes className="h-4 w-4" /> Conectores · próximamente</span>
          <span className={`${item} cursor-not-allowed text-muted-foreground opacity-60`}><Puzzle className="h-4 w-4" /> Skills · próximamente</span>
          <span className={`${item} cursor-not-allowed text-muted-foreground opacity-60`}><Boxes className="h-4 w-4" /> Google Drive · próximamente</span>
        </div>
      )}
    </div>
  );
}
