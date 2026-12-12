import { useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";

const MAX = 3 * 1024 * 1024; // casa con fileTooLarge ("máx 3 MB")

// Foto del cliente: sube a avatars/customers/{auth.uid()}/{uuid}.{ext} (política avatars_customer_write,
// migr ..214) y reporta la URL pública. El guardado real de photo_url lo hace el Save del form.
export function CustomerAvatarField({ url, onChange }: { url: string; onChange: (u: string) => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function pick(file: File) {
    setErr("");
    if (file.size > MAX) { setErr(t("fileTooLarge")); return; }
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id;
    if (!uid) return;
    setBusy(true);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `customers/${uid}/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: true });
    setBusy(false);
    if (up.error) { setErr(up.error.message); return; }
    onChange(supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl);
  }
  return (
    <div className="flex items-center gap-3 md:col-span-2">
      {url
        ? <img src={url} alt="" className="h-16 w-16 rounded-full object-cover" />
        : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary"><UserRound className="h-7 w-7 text-muted-foreground" /></span>}
      <div className="space-y-1">
        <div className="flex gap-2">
          <button type="button" disabled={busy} onClick={() => ref.current?.click()}
            className="rounded-lg border border-border bg-transparent px-3 py-1.5 text-xs font-semibold text-foreground disabled:opacity-50">
            {busy ? t("uploadUploading") : url ? t("uploadReplace") : t("uploadSelectImage")}
          </button>
          {url && <button type="button" onClick={() => onChange("")} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-destructive">{t("uploadRemove")}</button>}
        </div>
        {err && <p className="text-xs text-destructive">{err}</p>}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ""; }} />
    </div>
  );
}
