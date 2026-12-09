import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import type { Noticia } from "@shared/support/novedades/widgets/noticias.types";

type Row = { title: string; source: string; url: string; date: string; image?: string; summary?: string; category?: string };
const cache = new Map<string, Noticia[]>();

// Noticias en vivo vía Edge `news-feed` (RSS legales agregados del lado servidor; titular + fuente + enlace).
// Sin `paper` = feed general por idioma; con `paper` = feed de un periódico local. Caché de módulo por clave:
// no re-pide al re-montar. Fail-safe: ante error, lista vacía marcada.
export function useNoticias(paper?: string, category?: string) {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "es";
  const key = category ? `cat:${category}:${lang}` : paper ? `paper:${paper}` : lang;
  const [items, setItems] = useState<Noticia[]>(cache.get(key) ?? []);
  const [loading, setLoading] = useState(!cache.has(key));
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    const body = category ? { category, lang } : paper ? { paper } : { lang };
    const { data, error: e } = await supabase.functions.invoke("news-feed", { body });
    const rows = (data as { items?: Row[] } | null)?.items ?? [];
    if (e || !rows.length) { setError(true); setLoading(false); return; }
    const mapped = rows.map((r) => ({ id: r.url, ...r }));
    cache.set(key, mapped); setItems(mapped); setLoading(false);
  }, [key, paper, category, lang]);
  useEffect(() => {
    if (cache.has(key)) { setItems(cache.get(key) ?? []); setLoading(false); return; }
    void load();
  }, [key, load]);
  return { items, loading, error, reload: load };
}
