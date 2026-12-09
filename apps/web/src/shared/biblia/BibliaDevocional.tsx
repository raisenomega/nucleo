import { useEffect, useState } from "react";
import { Sparkles, Save, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { fetchPassage, type BiblePassage } from "@shared/biblia/biblia-api";
import { versiculoDelDia } from "@shared/biblia/biblia-versiculos-dia";
import { defaultVersion } from "@shared/biblia/biblia-versiones";
import { useBibliaDevocional } from "@shared/biblia/useBibliaDevocional.hook";

// Pestaña Devocional: versículo del día (card con gradiente, rotación diaria automática = "mensaje del día")
// + mi devocional de hoy (reflexión/anotaciones) persistido por fecha en DB (RLS solo-dueño). Fail-safe.
export function BibliaDevocional() {
  const { t, locale } = useI18n();
  const [vod, setVod] = useState<BiblePassage | null>(null);
  const { reflexion, setReflexion, save, saving, saved } = useBibliaDevocional();
  useEffect(() => {
    let alive = true;
    void (async () => { try { const p = await fetchPassage(versiculoDelDia(locale), defaultVersion(locale)); if (alive) setVod(p); } catch { /* fail-safe */ } })();
    return () => { alive = false; };
  }, [locale]);
  const hoy = new Date().toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-primary/15 via-accent/10 to-transparent p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary"><Sparkles className="h-4 w-4" />{t("bibliaVod")}</div>
        {vod ? (
          <>
            <p className="font-display text-base leading-relaxed text-foreground">{vod.verses.map((v) => v.text).join(" ")}</p>
            <p className="mt-2 text-sm font-bold text-primary">{vod.reference}</p>
          </>
        ) : <p className="text-sm text-muted-foreground">{t("bibliaLoading")}</p>}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-foreground">{t("bibliaDevToday")}</h3>
          <span className="text-xs capitalize text-muted-foreground">{hoy}</span>
        </div>
        <textarea value={reflexion} onChange={(e) => setReflexion(e.target.value)} rows={6} placeholder={t("bibliaDevPh")}
          className="w-full rounded-lg border border-border bg-background p-3 text-sm leading-relaxed text-foreground" />
        <button type="button" onClick={() => void save()} disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition disabled:opacity-50">
          {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{t(saved ? "bibliaDevSaved" : "bibliaDevSave")}
        </button>
      </div>
    </div>
  );
}
