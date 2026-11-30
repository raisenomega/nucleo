import { useState } from "react";
import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { parseCsv } from "@connectors/domain/csv";
import { useMigration, FIELDS, type Mapping } from "@connectors/application/useMigration.hook";

// Wizard de migración: subir CSV → la IA mapea columnas → preview → import idempotente a leads.
export function MigrationWizard({ onClose }: { onClose: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { busy, mapCsv, importLeads } = useMigration();
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [map, setMap] = useState<Mapping | null>(null);
  const [res, setRes] = useState<{ inserted: number; skipped: number } | null>(null);
  const [err, setErr] = useState("");
  const onFile = async (f: File | null) => {
    setErr(""); setRes(null); setMap(null); if (!f) return;
    const { headers, rows: r } = parseCsv(await f.text());
    if (!headers.length || !r.length) { setErr(es ? "CSV vacío o inválido." : "Empty/invalid CSV."); return; }
    setRows(r);
    const m = await mapCsv(headers, r);
    if (!m) setErr(es ? "No pude mapear (revisá tu key de IA en Conectores)." : "Mapping failed."); else setMap(m);
  };
  const mapped = map ? rows.map((r) => Object.fromEntries(FIELDS.map((f) => [f, map[f] ? r[map[f] as string] ?? "" : ""]))) : [];
  const doImport = async () => { const o = await importLeads(mapped); if (o) setRes(o); else setErr(es ? "Falló el import." : "Import failed."); };
  const td = "px-2 py-1";
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-4xl">
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-foreground">{es ? "Migración · CSV + IA" : "Migration · CSV + AI"} <span className="text-sm font-normal text-muted-foreground">· {es ? "importar clientes al CRM" : "import clients"}</span></h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-6 w-6" /></button>
        </div>
        <input type="file" accept=".csv,.txt" onChange={(e) => void onFile(e.target.files?.[0] ?? null)} className="block text-sm" />
        {err && <p className="text-sm text-destructive">{err}</p>}
        {busy && <p className="text-sm text-muted-foreground">…</p>}
        {res ? <p className="rounded-lg border border-green-600/40 bg-green-600/10 p-3 text-sm text-foreground">✓ {res.inserted} {es ? "importados" : "imported"} · {res.skipped} {es ? "omitidos (duplicados/incompletos)" : "skipped"}</p>
          : map && mapped.length > 0 && <>
            <div className="overflow-x-auto rounded-xl border border-border"><table className="w-full text-sm">
              <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr><th className={`${td} text-left`}>{es ? "Nombre" : "Name"}</th><th className={`${td} text-left`}>{es ? "Teléfono" : "Phone"}</th><th className={`${td} text-left`}>Email</th></tr></thead>
              <tbody>{mapped.slice(0, 8).map((r, i) => (<tr key={i} className="border-t border-border"><td className={td}>{String(r.contact_name)}</td><td className={td}>{String(r.phone)}</td><td className={`${td} text-muted-foreground`}>{String(r.email)}</td></tr>))}</tbody>
            </table></div>
            <p className="text-xs text-muted-foreground">{es ? `${mapped.length} filas · muestro 8. Los duplicados por teléfono se omiten.` : `${mapped.length} rows · showing 8. Duplicate phones skipped.`}</p>
            <button type="button" disabled={busy} onClick={() => void doImport()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{es ? `Importar ${mapped.length} al CRM` : `Import ${mapped.length}`}</button>
          </>}
      </div>
    </ScreenModal>
  );
}
