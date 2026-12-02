import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { Pagination } from "@shared/components/Pagination";
import { useI18n } from "@shared/i18n";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { renderPdfBlob } from "@shared/lib/render-pdf-blob";
import { attachFromBlob } from "@connectors/application/attach.helpers";
import { nucleoDocSources } from "@connectors/presentation/attach/nucleo-doc-sources";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";
import type { NucleoDocItem, NucleoDocSource } from "@connectors/presentation/attach/nucleo-doc.types";

// Picker "Documento de Núcleo": elegís tipo (Factura/Cotización) → lista → genera el PDF al vuelo → adjunta.
export function NucleoDocPicker({ onPick, onClose }: { onPick: (a: Attach) => void; onClose: () => void }) {
  const { t, locale } = useI18n(); const es = locale === "es"; const brand = usePdfBrand();
  const [src, setSrc] = useState<NucleoDocSource>(nucleoDocSources[0]);
  const [items, setItems] = useState<NucleoDocItem[] | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [page, setPage] = useState(1);
  useEffect(() => { setItems(null); setPage(1); void src.list().then(setItems).catch(() => setItems([])); }, [src]);
  const pick = async (id: string) => {
    setBusy(true); setErr("");
    try {
      const built = await src.build(id, brand, t);
      if (!built) throw new Error("build");
      onPick(await attachFromBlob(await renderPdfBlob(() => Promise.resolve(built.element)), built.filename, "application/pdf"));
    } catch { setErr(es ? "No se pudo generar el documento" : "Could not generate the document"); }
    finally { setBusy(false); }
  };
  const chip = (on: boolean) => `shrink-0 rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  const money = (n: number) => `$${n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const all = items ?? [];
  const paged = all.slice((page - 1) * 12, page * 12);
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-[1500px]">
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3"><p className="font-bold text-foreground">{es ? "Documentos del negocio" : "Business documents"}</p><button type="button" onClick={onClose} aria-label={es ? "Cerrar" : "Close"} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-5 w-5" /></button></div>
        <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {nucleoDocSources.map((s) => (
            <button key={s.key} type="button" onClick={() => setSrc(s)} className={chip(s.key === src.key)}>{s.label(es)}</button>
          ))}
        </div>
        {err && <p role="alert" className="px-4 pt-2 text-xs text-destructive">{err}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {busy && <p className="px-4 py-2 text-xs text-muted-foreground">{es ? "Generando…" : "Generating…"}</p>}
          {items === null ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>
            : all.length === 0 ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Sin documentos" : "No documents"}</p>
            : paged.map((it) => (
              <button key={it.id} type="button" disabled={busy} onClick={() => void pick(it.id)} className="grid w-full grid-cols-[1.4fr_1fr_1fr_auto] items-center gap-4 border-b border-border/50 px-4 py-3.5 text-left hover:bg-secondary disabled:opacity-50">
                <span className="truncate text-sm font-semibold text-foreground">{it.label}</span>
                <span className="whitespace-nowrap text-xs font-bold text-foreground">{money(it.amount)}</span>
                <span><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{src.dept(es)}</span></span>
                <span className="whitespace-nowrap text-right text-xs text-muted-foreground">{it.date ? new Date(it.date).toLocaleDateString(locale) : "—"}</span>
              </button>
            ))}
        </div>
        <div className="shrink-0 border-t border-border px-4 py-2"><Pagination total={all.length} page={page} onPageChange={setPage} /></div>
      </div>
    </ScreenModal>
  );
}
