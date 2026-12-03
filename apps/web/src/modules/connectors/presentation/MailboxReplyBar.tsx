import { Send, Bold, Italic, Underline, Save } from "lucide-react";
import { AttachMenu } from "@connectors/presentation/AttachMenu";

// Barra inferior del compositor: Enviar + (Guardar borrador) + formato (negrita/itálica/subrayado con ESTADO ACTIVO) + tamaño + adjuntar.
export function MailboxReplyBar({ busy, es, active, onFmt, onSize, onSend, onDevice, onNucleo, onBackup, onSaveDraft }: {
  busy: boolean; es: boolean; active: { b: boolean; i: boolean; u: boolean };
  onFmt: (cmd: string) => void; onSize: (v: string) => void; onSend: () => void; onDevice: () => void; onNucleo: () => void; onBackup: () => void; onSaveDraft?: () => void;
}) {
  const tb = (on: boolean) => `rounded border p-1.5 ${on ? "border-primary bg-primary/10 text-foreground" : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"}`;
  const noBlur = (e: { preventDefault: () => void }) => e.preventDefault();
  return (
    <div className="flex flex-wrap items-center gap-1 border-t border-border p-3">
      <button type="button" disabled={busy} onClick={onSend} className="mr-1 inline-flex items-center gap-1 rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" />{busy ? "…" : (es ? "Enviar" : "Send")}</button>
      {onSaveDraft && <button type="button" disabled={busy} onClick={onSaveDraft} title={es ? "Guardar borrador" : "Save draft"} className="mr-2 inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground hover:bg-background disabled:opacity-50"><Save className="h-4 w-4" />{es ? "Borrador" : "Draft"}</button>}
      <button type="button" title="Bold" onMouseDown={noBlur} onClick={() => onFmt("bold")} className={tb(active.b)}><Bold className="h-4 w-4" /></button>
      <button type="button" title="Italic" onMouseDown={noBlur} onClick={() => onFmt("italic")} className={tb(active.i)}><Italic className="h-4 w-4" /></button>
      <button type="button" title="Underline" onMouseDown={noBlur} onClick={() => onFmt("underline")} className={tb(active.u)}><Underline className="h-4 w-4" /></button>
      <span className="mx-1 h-5 w-px bg-border" />
      <button type="button" title={es ? "Pequeña" : "Small"} onMouseDown={noBlur} onClick={() => onSize("2")} className="rounded border border-transparent px-1.5 text-[10px] font-bold text-muted-foreground hover:bg-secondary hover:text-foreground">A</button>
      <button type="button" title={es ? "Mediana" : "Medium"} onMouseDown={noBlur} onClick={() => onSize("4")} className="rounded border border-transparent px-1.5 text-sm font-bold text-muted-foreground hover:bg-secondary hover:text-foreground">A</button>
      <button type="button" title={es ? "Grande" : "Large"} onMouseDown={noBlur} onClick={() => onSize("5")} className="rounded border border-transparent px-1.5 text-lg font-bold text-muted-foreground hover:bg-secondary hover:text-foreground">A</button>
      <AttachMenu es={es} onDevice={onDevice} onNucleo={onNucleo} onBackup={onBackup} />
    </div>
  );
}
