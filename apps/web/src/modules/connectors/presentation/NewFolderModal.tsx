import { useState } from "react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { folderKind } from "@connectors/presentation/MailboxFolders";
import type { FolderInfo } from "@connectors/application/useMailboxInbox.hook";

// Modal "Crear nueva carpeta": nombre + ubicación (sin carpeta principal o dentro de una carpeta propia).
export function NewFolderModal({ folders, onCreate, onClose }: {
  folders: FolderInfo[]; onCreate: (name: string, parent?: string) => Promise<string>; onClose: () => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [name, setName] = useState(""); const [parent, setParent] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const parents = folders.filter((f) => folderKind(f) === "custom");
  const go = async () => { if (!name.trim()) return; setBusy(true); setErr(""); const e = await onCreate(name.trim(), parent || undefined); setBusy(false); if (e) setErr(e); else onClose(); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-md">
      <div className="space-y-3 p-5">
        <p className="font-display text-lg font-bold text-foreground">{es ? "Crear nueva carpeta" : "Create folder"}</p>
        <p className="text-xs text-muted-foreground">{es ? "Crea carpetas para mantener organizada tu bandeja de entrada." : "Create folders to keep your inbox organized."}</p>
        <div>
          <label className="text-xs font-bold text-foreground">{es ? "Nombre" : "Name"}</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={es ? "p. ej., Facturas, Proyectos, Clientes" : "e.g., Invoices, Projects, Clients"} className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm" />
        </div>
        <div>
          <label className="text-xs font-bold text-foreground">{es ? "Ubicación" : "Location"}</label>
          <select value={parent} onChange={(e) => setParent(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm">
            <option value="">{es ? "Sin carpeta principal" : "No parent folder"}</option>
            {parents.map((f) => <option key={f.name} value={f.name}>{f.name.replace(/^INBOX[./]/, "")}</option>)}
          </select>
        </div>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg bg-secondary px-4 py-2 text-sm font-bold text-foreground">{es ? "Cancelar" : "Cancel"}</button>
          <button type="button" disabled={busy} onClick={() => void go()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Crear" : "Create")}</button>
        </div>
      </div>
    </ScreenModal>
  );
}
