import { useEffect, useRef, useState } from "react";
import { Camera, UserRound } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useSession } from "@shared/providers/SessionProvider";
import { supabase } from "@shared/lib/supabase";

// R7b-1: foto de perfil del empleado. Editable solo en el perfil propio; alimenta la firma de correo.
export function AvatarCircle({ profileId }: { profileId: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { session } = useSession();
  const uid = session?.userId ?? ""; const tenantId = session?.tenantId ?? "";
  const mine = !!uid && uid === profileId;
  const [url, setUrl] = useState<string>(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { void supabase.rpc("avatar_get", { p_user: profileId }).then(({ data }) => setUrl((data as string | null) ?? "")); }, [profileId]);
  const onFile = async (f: File | null) => {
    if (!f || !mine) return;
    if (!/^image\//.test(f.type) || f.size > 4 * 1024 * 1024) { setErr(es ? "Imagen inválida (máx 4 MB)" : "Invalid image (max 4 MB)"); return; }
    setBusy(true); setErr("");
    const ext = (f.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${tenantId}/${uid}/avatar.${ext}`;
    const up = await supabase.storage.from("avatars").upload(path, f, { upsert: true, contentType: f.type });
    if (up.error) { setBusy(false); setErr(up.error.message); return; }
    const pub = `${supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
    const { error } = await supabase.rpc("set_my_avatar", { p_url: pub });
    setBusy(false); if (error) setErr(error.message); else setUrl(pub);
  };
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-20 w-20 shrink-0">
        {url ? <img src={url} alt="" className="h-20 w-20 rounded-full object-cover" />
          : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-muted-foreground"><UserRound className="h-8 w-8" /></div>}
        {mine && <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} title={es ? "Cambiar foto" : "Change photo"}
          className="absolute bottom-0 right-0 rounded-full bg-primary p-1.5 text-primary-foreground disabled:opacity-50"><Camera className="h-4 w-4" /></button>}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-muted-foreground">{es ? "Foto de perfil" : "Profile photo"}</p>
        <p className="text-xs text-muted-foreground">{mine ? (busy ? "…" : (es ? "Se usa en tu firma de correo" : "Used in your email signature")) : (es ? "Solo el dueño la edita" : "Only the owner can edit")}</p>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
    </div>
  );
}
