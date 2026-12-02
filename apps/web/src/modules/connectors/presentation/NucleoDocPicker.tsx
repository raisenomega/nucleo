import { useEffect, useState } from "react";
import { ScreenModal } from "@shared/components/ScreenModal";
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
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { setItems(null); void src.list().then(setItems).catch(() => setItems([])); }, [src]);
  const pick = async (id: string) => {
    setBusy(true); setErr("");
    try {
      const built = await src.build(id, brand, t);
      if (!built) throw new Error("build");
      onPick(await attachFromBlob(await renderPdfBlob(() => Promise.resolve(built.element)), built.filename, "application/pdf"));
    } catch { setErr(es ? "No se pudo generar el documento" : "Could not generate the document"); }
    finally { setBusy(false); }
  };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-md">
      <div className="flex max-h-[80vh] flex-col">
        <p className="border-b border-border p-3 font-bold text-foreground">{es ? "Documento de Núcleo" : "Núcleo document"}</p>
        <div className="flex gap-2 border-b border-border p-3">
          {nucleoDocSources.map((s) => (
            <button key={s.key} type="button" onClick={() => setSrc(s)} className={`rounded-full px-3 py-1 text-xs font-bold ${s.key === src.key ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{s.label(es)}</button>
          ))}
        </div>
        {err && <p role="alert" className="px-3 pt-2 text-xs text-destructive">{err}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {items === null ? <p className="p-3 text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>
            : items.length === 0 ? <p className="p-3 text-sm text-muted-foreground">{es ? "Sin documentos" : "No documents"}</p>
            : items.map((it) => (
              <button key={it.id} type="button" disabled={busy} onClick={() => void pick(it.id)} className="block w-full rounded px-3 py-2 text-left text-sm text-foreground hover:bg-secondary disabled:opacity-50">{it.label}</button>
            ))}
        </div>
      </div>
    </ScreenModal>
  );
}
