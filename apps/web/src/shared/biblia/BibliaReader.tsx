import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BIBLE_BOOKS } from "@shared/biblia/biblia-books";
import { fetchPassage, type BiblePassage } from "@shared/biblia/biblia-api";

// Pestaña "Leer": selector de libro + capítulo, o buscador libre por referencia ("Juan 3:16"). Solo lectura.
export function BibliaReader() {
  const { t } = useI18n();
  const [bookIdx, setBookIdx] = useState(42); // Juan
  const [chapter, setChapter] = useState(3);
  const [q, setQ] = useState("");
  const [data, setData] = useState<BiblePassage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const load = useCallback(async (ref: string) => {
    setLoading(true); setError(false);
    try { setData(await fetchPassage(ref)); } catch { setError(true); } finally { setLoading(false); }
  }, []);
  useEffect(() => { const b = BIBLE_BOOKS[bookIdx]; if (b) void load(`${b.name} ${chapter}`); }, [bookIdx, chapter, load]);
  const book = BIBLE_BOOKS[bookIdx];
  const field = "rounded-lg bg-secondary px-3 py-1.5 text-sm font-semibold text-foreground";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select value={bookIdx} onChange={(e) => { setBookIdx(Number(e.target.value)); setChapter(1); }} className={field} aria-label={t("bibliaBook")}>
          {BIBLE_BOOKS.map((b, i) => (<option key={b.name} value={i}>{b.name}</option>))}
        </select>
        <select value={chapter} onChange={(e) => setChapter(Number(e.target.value))} className={field} aria-label={t("bibliaChapter")}>
          {Array.from({ length: book?.chapters ?? 1 }, (_, i) => i + 1).map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) void load(q); }} className="flex items-center gap-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("bibliaSearchPh")}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground" />
          <button type="submit" className="rounded-lg bg-primary p-1.5 text-primary-foreground" aria-label={t("bibliaSearch")}><Search className="h-4 w-4" /></button>
        </form>
      </div>
      {loading && <p className="text-sm text-muted-foreground">{t("bibliaLoading")}</p>}
      {error && <p className="text-sm text-destructive">{t("bibliaError")}</p>}
      {data && !loading && (
        <div className="space-y-2">
          <h3 className="font-display text-lg font-bold text-foreground">{data.reference}</h3>
          <div className="space-y-1.5 leading-relaxed">
            {data.verses.map((v) => (
              <p key={`${v.chapter}:${v.verse}`} className="text-sm text-foreground">
                <sup className="mr-1 font-bold text-primary">{v.verse}</sup>{v.text}
              </p>
            ))}
          </div>
          <p className="pt-2 text-[10px] text-muted-foreground">{t("bibliaSource")}</p>
        </div>
      )}
    </div>
  );
}
