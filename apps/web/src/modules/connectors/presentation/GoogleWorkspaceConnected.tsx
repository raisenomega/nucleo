import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useGoogleSync } from "@connectors/application/useGoogleSync.hook";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";

const LABELS: Record<string, string> = { "calendar.events": "eventos de calendario", "people.connections": "contactos", "drive.files": "archivos de Drive", "sheets.values": "hojas" };

// Google Workspace conectado (Z1): "Sincronizar" baja el respaldo crudo de Calendar a Documentos→Backup.
// El reparto a Agenda (Z2) se mapea contra los payloads reales. Desconectar + borrar datos robustos.
export function GoogleWorkspaceConnected() {
  const { locale } = useI18n(); const es = locale === "es";
  const { latest, mapped, syncing, err, sync } = useGoogleSync(es);
  const [busy, setBusy] = useState(false); const [dErr, setDErr] = useState(""); const [pMsg, setPMsg] = useState("");
  const disconnect = async () => {
    setBusy(true); setDErr("");
    const { error } = await supabase.functions.invoke("connector-oauth/revoke/google_workspace", { body: {} });
    if (error) { const r = await fnErrorMessage(error); setDErr(r ? friendlyConnErr(r, es) : (es ? "No se pudo desconectar." : "Could not disconnect.")); setBusy(false); return; }
    window.location.reload();
  };
  const purge = async () => {
    if (!window.confirm(es ? "¿Borrar los datos importados de Google? No se puede deshacer." : "Delete imported Google data? Cannot be undone.")) return;
    setPMsg(""); const { data, error } = await supabase.rpc("connector_purge", { p_key: "google_workspace" });
    if (error) { setPMsg(friendlyConnErr(error.message, es)); return; }
    const r = data as { import_rows?: number } | null;
    setPMsg(es ? `Borrado: ${r?.import_rows ?? 0} registros de respaldo.` : `Deleted: ${r?.import_rows ?? 0} backup rows.`);
  };
  const counts = latest?.counts ?? {};
  const summary = Object.entries(counts).map(([k, v]) => `${v} ${LABELS[k] ?? k}`).join(" · ");
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-green-600/40 bg-green-600/10 p-3 text-sm text-foreground">✓ {es ? "Google Workspace conectado." : "Google Workspace connected."}</p>
      <div className="rounded-lg border border-border p-3">
        <p className="text-sm font-semibold text-foreground">{es ? "Sincronizar mi Google Workspace" : "Sync my Google Workspace"}</p>
        <p className="mt-1 text-xs text-muted-foreground">{es ? "Baja calendario, contactos, Drive y Sheets; reparte eventos → Agenda y contactos → CRM, y guarda tus archivos de Drive y hojas en el respaldo. Con procedencia, sin enviar emails." : "Pulls calendar, contacts, Drive and Sheets; distributes events → Agenda and contacts → CRM, and archives your Drive files and sheets in the backup. With provenance, no emails."}</p>
        {latest?.finished_at && <p className="mt-2 text-xs text-muted-foreground">{es ? "Última sync:" : "Last sync:"} {new Date(latest.finished_at).toLocaleString(locale)} · {summary || "—"}{(latest.status === "error" || latest.status === "partial") ? ` · ⚠️ ${latest.error ?? latest.status}` : ""}</p>}
        {mapped && <p className="mt-1 text-xs font-bold text-green-600">{es ? "Repartido:" : "Distributed:"} +{mapped.events ?? 0} {es ? "eventos → Agenda" : "events → Agenda"} · +{mapped.contacts ?? 0} {es ? "contactos → CRM" : "contacts → CRM"}</p>}
        {err && <p role="alert" className="mt-1 text-xs text-destructive">{err}</p>}
        <button type="button" disabled={syncing} onClick={() => void sync()} aria-busy={syncing} className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{syncing ? (es ? "Sincronizando…" : "Syncing…") : (es ? "Sincronizar ahora" : "Sync now")}</button>
      </div>
      {dErr && <p role="alert" className="text-sm text-destructive">{dErr}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void disconnect()} aria-busy={busy} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary disabled:opacity-50">{busy ? "…" : (es ? "Desconectar" : "Disconnect")}</button>
        <button type="button" onClick={() => void purge()} className="rounded-lg border border-destructive/40 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10">{es ? "Borrar datos importados" : "Delete imported data"}</button>
      </div>
      {pMsg && <p className="text-xs text-muted-foreground">{pMsg}</p>}
    </div>
  );
}
