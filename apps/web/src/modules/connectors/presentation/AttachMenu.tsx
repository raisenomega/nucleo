import { useState } from "react";
import { Paperclip, Upload, FileText, FolderOpen } from "lucide-react";

// Menú del ícono de adjuntar: Dispositivo (A) · Documento de Núcleo (B) · Backup / Archivos (C).
export function AttachMenu({ es, onDevice, onNucleo, onBackup }: { es: boolean; onDevice: () => void; onNucleo: () => void; onBackup: () => void }) {
  const [open, setOpen] = useState(false);
  const item = "flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-secondary";
  const run = (fn: () => void) => { setOpen(false); fn(); };
  return (
    <div className="relative">
      <button type="button" title={es ? "Adjuntar" : "Attach"} onClick={() => setOpen((v) => !v)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Paperclip className="h-4 w-4" /></button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-10 cursor-default" />
          <div className="absolute bottom-full left-0 z-20 mb-1 w-52 overflow-hidden rounded-lg border border-border bg-background shadow-lg">
            <button type="button" onClick={() => run(onDevice)} className={item}><Upload className="h-4 w-4 shrink-0" />{es ? "Dispositivo" : "Device"}</button>
            <button type="button" onClick={() => run(onNucleo)} className={item}><FileText className="h-4 w-4 shrink-0" />{es ? "Documentos del negocio" : "Business documents"}</button>
            <button type="button" onClick={() => run(onBackup)} className={item}><FolderOpen className="h-4 w-4 shrink-0" />{es ? "Backup / Archivos" : "Backup / Files"}</button>
          </div>
        </>
      )}
    </div>
  );
}
