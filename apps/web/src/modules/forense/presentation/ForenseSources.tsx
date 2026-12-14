import { useI18n } from "@shared/i18n";
import { useForenseSources } from "@forense/presentation/forense-sources";
import { ForenseSourceRow } from "@forense/presentation/ForenseSourceRow";

// FF-8a · Panel de Fuentes (chip "Fuentes" de /forense): de dónde salen los libros que alimentan al
// Optimizer. Honesto: hoy solo QuickBooks/Zoho están vivos; el resto se pinta gris hasta conectarse.
export function ForenseSources() {
  const { t } = useI18n();
  const { sources, loading } = useForenseSources();
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div>
        <h3 className="text-base font-bold text-foreground">{t("forenseSrcTitle")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{t("forenseSrcIntro")}</p>
      </div>
      {!loading && sources.length === 0 && <p className="text-sm text-muted-foreground">{t("forenseSrcEmpty")}</p>}
      <div className="space-y-2">
        {sources.map((s) => (
          <ForenseSourceRow key={s.key} s={s} />
        ))}
      </div>
    </div>
  );
}
