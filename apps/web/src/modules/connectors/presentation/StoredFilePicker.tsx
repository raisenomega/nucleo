import { useState } from "react";
import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { Pagination } from "@shared/components/Pagination";
import { useI18n } from "@shared/i18n";
import { useDocuments } from "@documents/application/useDocuments.hook";
import { supabaseDocumentRepository } from "@documents/infrastructure/supabase-document.repository";
import { DOC_CATEGORIES, DOC_CAT_KEY } from "@documents/presentation/doc-ui";
import { preferLink, attachFromBlob, linkBlockHtml } from "@connectors/application/attach.helpers";
import { BackupAttachList } from "@connectors/presentation/BackupAttachList";
import { AgentDocsAttachList } from "@connectors/presentation/AgentDocsAttachList";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

const LINK_TTL = 7 * 24 * 3600; // enlace firmado válido 7 días para el caso "archivo grande"

// Picker de adjuntos con chips principales Todos | Backup | Agentes. "Todos" = documentos del tenant (/documents,
// con chips por categoría): ≤10MB binario, más grande = enlace firmado (7d) en el cuerpo. "Backup" = respaldo de terceros.
export function StoredFilePicker({ onPick, onLink, onClose }: {
  onPick: (a: Attach) => void; onLink: (html: string) => void; onClose: () => void;
}) {
  const { t, locale } = useI18n(); const es = locale === "es";
  const m = useDocuments(supabaseDocumentRepository);
  const [mode, setMode] = useState<"docs" | "backup" | "agents">("docs");
  const [cat, setCat] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [page, setPage] = useState(1);
  const rows = cat ? m.list.filter((d) => d.category === cat) : m.list;
  const paged = rows.slice((page - 1) * 12, page * 12);
  const pick = async (fileUrl: string, fileName: string) => {
    setBusy(true); setErr("");
    try {
      const url = await m.signedUrl(fileUrl, LINK_TTL);
      if (!url) throw new Error("url");
      const blob = await (await fetch(url)).blob();
      if (preferLink(blob.size)) onLink(linkBlockHtml(url, fileName, blob.size, es));
      else onPick(await attachFromBlob(blob, fileName));
    } catch { setErr(es ? "No se pudo adjuntar el archivo" : "Could not attach the file"); }
    finally { setBusy(false); }
  };
  const chip = (on: boolean) => `shrink-0 rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  const fdate = (s: string | null) => (s ? new Date(s).toLocaleDateString(locale) : "");
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-[1500px]">
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3"><p className="font-bold text-foreground">{es ? "Backup / Archivos" : "Backup / Files"}</p><button type="button" onClick={onClose} aria-label={es ? "Cerrar" : "Close"} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-5 w-5" /></button></div>
        <div className="flex shrink-0 gap-2 border-b border-border px-4 py-3">
          <button type="button" onClick={() => { setMode("docs"); setPage(1); }} className={chip(mode === "docs")}>{es ? "Todos" : "All"}</button>
          <button type="button" onClick={() => { setMode("backup"); setPage(1); }} className={chip(mode === "backup")}>Backup</button>
          <button type="button" onClick={() => { setMode("agents"); setPage(1); }} className={chip(mode === "agents")}>{es ? "Agentes" : "Agents"}</button>
        </div>
        {mode === "backup" ? <BackupAttachList onPick={onPick} />
        : mode === "agents" ? <AgentDocsAttachList onPick={onPick} onLink={onLink} /> : (
          <>
            <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {DOC_CATEGORIES.map((c) => <button key={c} type="button" onClick={() => { setCat(cat === c ? "" : c); setPage(1); }} className={chip(cat === c)}>{t(DOC_CAT_KEY[c])}</button>)}
            </div>
            {err && <p role="alert" className="px-4 pt-2 text-xs text-destructive">{err}</p>}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {busy && <p className="px-4 py-2 text-xs text-muted-foreground">{es ? "Adjuntando…" : "Attaching…"}</p>}
              {rows.length === 0 ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Sin documentos" : "No documents"}</p>
                : paged.map((d) => (
                  <button key={d.id} type="button" disabled={busy} onClick={() => void pick(d.fileUrl, d.fileName)} className="grid w-full grid-cols-[1.4fr_2fr_auto] items-center gap-4 border-b border-border/50 px-4 py-3.5 text-left hover:bg-secondary disabled:opacity-50">
                    <span className="truncate text-sm font-semibold text-foreground">{d.title}</span>
                    <span className="truncate text-xs text-muted-foreground">{d.description || d.fileName}</span>
                    <span className="whitespace-nowrap text-xs text-muted-foreground">{fdate(d.effectiveDate || d.createdAt)}</span>
                  </button>
                ))}
            </div>
            <div className="shrink-0 border-t border-border px-4 py-2"><Pagination total={rows.length} page={page} onPageChange={setPage} /></div>
          </>
        )}
      </div>
    </ScreenModal>
  );
}
