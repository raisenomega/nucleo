import { useState } from "react";
import { FolderInput } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { FolderInfo } from "@connectors/application/useMailboxInbox.hook";

// Mover el correo abierto a una carpeta arbitraria (R8): desplegable con las carpetas del buzón (sin la actual).
export function MailboxMoveMenu({ folders, current, onMove, className }: { folders: FolderInfo[]; current: string; onMove: (target: string) => void; className?: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const [open, setOpen] = useState(false);
  const targets = folders.filter((f) => f.name !== current);
  const label = (n: string) => n.replace(/^INBOX[./]/, "") || n;
  if (targets.length === 0) return null;
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className={className}><FolderInput className="h-4 w-4" />{es ? "Mover a" : "Move to"}</button>
      {open && <>
        <button type="button" aria-label={es ? "Cerrar menú" : "Close menu"} onClick={() => setOpen(false)} className="fixed inset-0 z-10 cursor-default" />
        <div className="absolute bottom-full z-20 mb-1 max-h-60 w-56 overflow-y-auto rounded-lg border border-border bg-card p-1 shadow-lg">
          {targets.map((f) => <button key={f.name} type="button" onClick={() => { setOpen(false); onMove(f.name); }} className="block w-full truncate rounded px-3 py-1.5 text-left text-sm text-foreground hover:bg-secondary">{label(f.name)}</button>)}
        </div>
      </>}
    </div>
  );
}
