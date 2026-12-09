import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { fetchPassage, type BiblePassage } from "@shared/biblia/biblia-api";
import { defaultVersion } from "@shared/biblia/biblia-versiones";

// Muestra un versículo fijado (pin "biblia:<ref>") re-consultándolo por su referencia, en el idioma de la app.
export function BibliaPinView({ refId }: { refId: string }) {
  const { t, locale } = useI18n();
  const [data, setData] = useState<BiblePassage | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    void (async () => {
      try { const p = await fetchPassage(refId, defaultVersion(locale)); if (alive) setData(p); }
      catch { if (alive) setError(true); }
    })();
    return () => { alive = false; };
  }, [refId, locale]);
  if (error) return <p className="text-sm text-destructive">{t("bibliaError")}</p>;
  if (!data) return <p className="text-sm text-muted-foreground">{t("bibliaLoading")}</p>;
  return (
    <div className="space-y-2">
      <h3 className="font-display text-lg font-bold text-foreground">{data.reference}</h3>
      <div className="space-y-1.5 leading-relaxed">
        {data.verses.map((v) => (
          <p key={`${v.chapter}:${v.verse}`} className="flex gap-1.5 text-sm text-foreground">
            <sup className="mt-1 shrink-0 font-bold text-primary">{v.verse}</sup><span className="flex-1">{v.text}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
