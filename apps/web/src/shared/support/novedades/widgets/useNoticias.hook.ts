import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import type { Noticia } from "@shared/support/novedades/widgets/noticias.types";

type Row = { title: string; source: string; url: string; date: string; image?: string; summary?: string; category?: string };
const cache = new Map<string, Noticia[]>();

// Noticias en vivo vía Edge `news-feed` (RSS legales agregados del lado servidor; titular + fuente + enlace).
// Caché de módulo por idioma: no re-pide al re-montar el widget. Fail-safe: ante error, lista vacía marcada.
export function useNoticias() {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "es";
  const [items, setItems] = useState<Noticia[]>(cache.get(lang) ?? []);
  const [loading, setLoading] = useState(!cache.has(lang));
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    const { data, error: e } = await supabase.functions.invoke("news-feed", { body: { lang } });
    const rows = (data as { items?: Row[] } | null)?.items ?? [];
    if (e || !rows.length) { setError(true); setLoading(false); return; }
    const mapped = rows.map((r) => ({ id: r.url, ...r }));
    cache.set(lang, mapped); setItems(mapped); setLoading(false);
  }, [lang]);
  useEffect(() => {
    if (cache.has(lang)) { setItems(cache.get(lang) ?? []); setLoading(false); return; }
    void load();
  }, [lang, load]);
  return { items, loading, error, reload: load };
}
