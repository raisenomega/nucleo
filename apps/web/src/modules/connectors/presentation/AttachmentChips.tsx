import { useState } from "react";
import { Paperclip, Download } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { AttMeta, Attach } from "@connectors/application/useMailboxInbox.hook";

const kb = (n: number) => n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;

// Chips de adjuntos recibidos (R2): descarga el binario bajo demanda (base64 → Blob) y lo guarda.
export function AttachmentChips({ attachments, fetchAtt }: {
  attachments: AttMeta[]; fetchAtt: (idx: number) => Promise<Attach | null>;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [busy, setBusy] = useState<number | null>(null);
  if (attachments.length === 0) return null;
  const save = async (a: AttMeta) => {
    setBusy(a.idx);
    try {
      const f = await fetchAtt(a.idx);
      if (!f) return;
      const bytes = Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: f.type }));
      const el = document.createElement("a"); el.href = url; el.download = f.filename; el.click();
      URL.revokeObjectURL(url);
    } finally { setBusy(null); }
  };
  return (
    <div className="flex flex-wrap gap-2 border-t border-border p-3">
      {attachments.map((a) => (
        <button key={a.idx} type="button" onClick={() => void save(a)} disabled={busy === a.idx}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-bold text-foreground hover:bg-background disabled:opacity-50">
          <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="max-w-48 truncate">{a.filename}</span>
          <span className="text-muted-foreground">{kb(a.size)}</span>
          {busy === a.idx ? <span className="text-muted-foreground">…</span> : <Download className="h-3.5 w-3.5" />}
        </button>
      ))}
      <span className="sr-only">{es ? "Adjuntos" : "Attachments"}</span>
    </div>
  );
}
