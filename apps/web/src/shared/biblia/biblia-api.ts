// Lectura de la Biblia (Reina-Valera 1909) vía bible-api.com: sin key, CORS, acepta nombres de libro en
// inglés y en español ("juan 3:16"). Solo lectura pública — NO toca data del tenant. Fail-safe: ante error
// el lector muestra reintento. La procedencia (fuente RVR 1909 · bible-api.com) se muestra bajo el pasaje.
export type BibleVerse = { book_name: string; chapter: number; verse: number; text: string };
export type BiblePassage = { reference: string; verses: BibleVerse[] };

type RawVerse = { book_name?: string; chapter?: number; verse?: number; text?: string };
type RawResp = { reference?: string; verses?: RawVerse[]; error?: string };

export async function fetchPassage(ref: string, translation = "rv1909"): Promise<BiblePassage> {
  const q = encodeURIComponent(ref.trim());
  const r = await fetch(`https://bible-api.com/${q}?translation=${encodeURIComponent(translation)}`);
  if (!r.ok) throw new Error("http");
  const j = (await r.json()) as RawResp;
  if (j.error || !j.verses?.length) throw new Error(j.error ?? "empty");
  return {
    reference: j.reference ?? ref,
    verses: j.verses.map((v) => ({
      book_name: v.book_name ?? "", chapter: v.chapter ?? 0, verse: v.verse ?? 0, text: (v.text ?? "").trim(),
    })),
  };
}
