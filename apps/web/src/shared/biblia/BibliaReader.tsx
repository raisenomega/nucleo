import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BIBLE_BOOKS, bookName } from "@shared/biblia/biblia-books";
import { versionsFor, defaultVersion, versionBadge } from "@shared/biblia/biblia-versiones";
import { fetchPassage, type BiblePassage } from "@shared/biblia/biblia-api";
import { BibliaVerse } from "@shared/biblia/BibliaVerse";
import { useTextSelection } from "@shared/biblia/useTextSelection.hook";
import { BibliaSelectionToolbar } from "@shared/biblia/BibliaSelectionToolbar";

// Pestaña "Leer": selector de libro + capítulo, buscador libre y selector de versión. El idioma de la app
// (ES/EN) decide libros, versiones y la consulta a la API. La procedencia muestra la licencia de la versión.
export function BibliaReader() {
  const { t, locale } = useI18n();
  const [bookIdx, setBookIdx] = useState(42); // Juan / John
  const [chapter, setChapter] = useState(3);
  const [q, setQ] = useState("");
  const [version, setVersion] = useState(defaultVersion(locale));
  const [data, setData] = useState<BiblePassage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { setVersion(defaultVersion(locale)); }, [locale]);
  const load = useCallback(async (ref: string) => {
    setLoading(true); setError(false);
    try { setData(await fetchPassage(ref, version)); } catch { setError(true); } finally { setLoading(false); }
  }, [version]);
  useEffect(() => { const b = BIBLE_BOOKS[bookIdx]; if (b) void load(`${bookName(b, locale)} ${chapter}`); }, [bookIdx, chapter, load, locale]);
  const book = BIBLE_BOOKS[bookIdx];
  const versesRef = useRef<HTMLDivElement>(null);
  const { sel, clear } = useTextSelection(versesRef);
  const field = "rounded-lg bg-secondary px-3 py-1.5 text-sm font-semibold text-foreground";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select value={bookIdx} onChange={(e) => { setBookIdx(Number(e.target.value)); setChapter(1); }} className={field} aria-label={t("bibliaBook")}>
          {BIBLE_BOOKS.map((b, i) => (<option key={b.en} value={i}>{bookName(b, locale)}</option>))}
        </select>
        <select value={chapter} onChange={(e) => setChapter(Number(e.target.value))} className={field} aria-label={t("bibliaChapter")}>
          {Array.from({ length: book?.chapters ?? 1 }, (_, i) => i + 1).map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) void load(q); }} className="flex items-center gap-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("bibliaSearchPh")}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground" />
          <button type="submit" className="rounded-lg bg-primary p-1.5 text-primary-foreground" aria-label={t("bibliaSearch")}><Search className="h-4 w-4" /></button>
        </form>
        <select value={version} onChange={(e) => setVersion(e.target.value)} className={field} aria-label={t("bibliaVersion")}>
          {versionsFor(locale).map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
        </select>
      </div>
      {loading && <p className="text-sm text-muted-foreground">{t("bibliaLoading")}</p>}
      {error && <p className="text-sm text-destructive">{t("bibliaError")}</p>}
      {data && !loading && (
        <div className="space-y-2">
          <h3 className="font-display text-lg font-bold text-foreground">{data.reference}</h3>
          <div ref={versesRef} className="space-y-1.5 leading-relaxed">
            {data.verses.map((v) => (<BibliaVerse key={`${v.chapter}:${v.verse}`} v={v} />))}
          </div>
          <p className="pt-2 text-[10px] text-muted-foreground">{t("bibliaSource")} {versionBadge(version)}</p>
        </div>
      )}
      {sel && <BibliaSelectionToolbar sel={sel} onDone={clear} />}
    </div>
  );
}
