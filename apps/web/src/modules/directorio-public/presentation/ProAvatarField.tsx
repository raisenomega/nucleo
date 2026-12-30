import { useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { uploadProAvatar, setMyAvatar } from "@shared/directorio/directorio-avatar";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R18 · El pro sube/cambia su foto de perfil: sube al bucket avatars, persiste avatar_url y recarga la vista.
export function ProAvatarField({ url, c, onSaved }: { url: string; c: ProPortalCopy; onSaved: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function pick(file: File) {
    setErr(""); setBusy(true);
    const up = await uploadProAvatar(file);
    if ("error" in up) { setBusy(false); setErr(up.error === "file_too_large" ? c.avatarTooLarge : up.error); return; }
    const e = await setMyAvatar(up.url);
    setBusy(false);
    if (e) { setErr(e); return; }
    onSaved();
  }
  return (
    <div className="flex items-center gap-3">
      {url
        ? <img src={url} alt="" className="h-16 w-16 rounded-full object-cover" />
        : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary"><UserRound className="h-7 w-7 text-muted-foreground" /></span>}
      <div className="space-y-1">
        <button type="button" disabled={busy} onClick={() => ref.current?.click()}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground disabled:opacity-50">
          {busy ? c.avatarUploading : url ? c.avatarReplace : c.avatarSelect}</button>
        {err && <p className="text-xs text-destructive">{err}</p>}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ""; }} />
    </div>
  );
}
