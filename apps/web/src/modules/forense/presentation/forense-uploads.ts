import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

const BUCKET = "forense-uploads";
export type ForenseUpload = {
  id: string; file_path: string; file_name: string; size_bytes: number | null;
  period_month: string | null; source: string; created_at: string;
};

// FF-8b · Subidas de respaldo del tenant en el chip Fuentes: planillas/documentos que el cliente aporta.
// Van al bucket privado forense-uploads (AV global los escanea vía el trigger bucket-agnóstico). RLS
// tenant-scoped directa (molde income_evidence). source='customer' => badge "Subido por el cliente".
export function useForenseUploads(tenantId: string | null) {
  const [items, setItems] = useState<ForenseUpload[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("forense_uploads").select("*").order("created_at", { ascending: false });
    setItems((data as ForenseUpload[]) ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const upload = useCallback(async (files: File[]) => {
    if (!tenantId) return;
    setBusy(true);
    for (const file of files) {
      const safe = file.name.replace(/[^\w.-]/g, "_");
      const path = `${tenantId}/${crypto.randomUUID()}/${safe}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file);
      if (!error) await supabase.from("forense_uploads").insert({ file_path: path, file_name: file.name, size_bytes: file.size });
    }
    setBusy(false);
    await refresh();
  }, [tenantId, refresh]);

  const remove = useCallback(async (u: ForenseUpload) => {
    await supabase.storage.from(BUCKET).remove([u.file_path]);
    await supabase.from("forense_uploads").delete().eq("id", u.id);
    await refresh();
  }, [refresh]);

  const open = useCallback(async (u: ForenseUpload) => {
    const { data } = await supabase.storage.from(BUCKET).createSignedUrl(u.file_path, 3600);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener");
  }, []);

  return { items, loading, busy, upload, remove, open };
}
