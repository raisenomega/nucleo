import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { useSession } from "@shared/providers/SessionProvider";
import { supabase } from "@shared/lib/supabase";

// R7b-1: foto de perfil (el círculo del header de Equipo). Editable solo en el perfil propio; alimenta la firma.
export function AvatarCircle({ profileId, name = "" }: { profileId: string; name?: string }) {
  const { session } = useSession();
  const uid = session?.userId ?? ""; const tenantId = session?.tenantId ?? "";
  const mine = !!uid && uid === profileId;
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { void supabase.rpc("avatar_get", { p_user: profileId }).then(({ data }) => setUrl((data as string | null) ?? "")); }, [profileId]);
  const onFile = async (f: File | null) => {
    if (!f || !mine) return;
    if (!/^image\//.test(f.type) || f.size > 4 * 1024 * 1024) { window.alert("Imagen inválida (máx 4 MB)"); return; }
    setBusy(true);
    const ext = (f.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${tenantId}/${uid}/avatar.${ext}`;
    const up = await supabase.storage.from("avatars").upload(path, f, { upsert: true, contentType: f.type });
    if (up.error) { setBusy(false); window.alert(up.error.message); return; }
    const pub = `${supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
    const { error } = await supabase.rpc("set_my_avatar", { p_url: pub });
    setBusy(false); if (error) window.alert(error.message); else setUrl(pub);
  };
  return (
    <div className="relative h-14 w-14 shrink-0">
      {url ? <img src={url} alt="" className="h-14 w-14 rounded-full object-cover" />
        : <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">{name.charAt(0)}</span>}
      {mine && <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} aria-label="Cambiar foto"
        className="absolute bottom-0 right-0 rounded-full bg-foreground p-1 text-background disabled:opacity-50"><Camera className="h-3.5 w-3.5" /></button>}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
    </div>
  );
}
