import { useState } from "react";
import { Paperclip, Download } from "lucide-react";
import { signedAttachmentUrl } from "@shared/directorio/directorio-deal-attachments";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";

// DIR-4e·R2 · Adjunto dentro de una burbuja: nombre del archivo + descarga (abre URL firmada temporal en pestaña nueva).
export function DealAttachment({ lang, path, name }: { lang: RoomLang; path: string; name: string }) {
  const c = DIR_ROOM_COPY[lang];
  const [busy, setBusy] = useState(false);
  const onDownload = () => {
    setBusy(true);
    void signedAttachmentUrl(path).then((url) => {
      setBusy(false);
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    });
  };
  return (
    <button type="button" onClick={onDownload} disabled={busy} title={c.download}
      className="mt-1 inline-flex items-center gap-2 rounded-lg border border-border bg-background/60 px-2 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50">
      <Paperclip className="h-3.5 w-3.5 shrink-0" />
      <span className="max-w-[160px] truncate">{name}</span>
      <Download className="h-3.5 w-3.5 shrink-0" />
    </button>
  );
}
