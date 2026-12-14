import { ExternalLink, FilePen } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";

export type DraftForm = {
  code: string; name: string; jurisdiction: string; category: string;
  frequency: string | null; source_url: string | null; status: string;
};

// FF-11a/b · Fila del chip Borradores: forma aplicable + jurisdicción/categoría + estado + (si la soportamos)
// botón "Llenar" que abre su cédula + enlace a la fuente oficial. Piloto de llenado = 480.2.
export function ForenseDraftRow({ f, onOpen }: { f: DraftForm; onOpen?: (code: string) => void }) {
  const { t } = useI18n();
  const stKey = `forenseDraftStatus_${f.status}` as TranslationKey;
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3">
      <span className="text-sm font-bold text-foreground">{f.name}</span>
      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{f.jurisdiction} · {f.category}</span>
      <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{t(stKey)}</span>
      {onOpen && (f.code === "480.2" || f.code === "SC 2915") && (
        <button type="button" onClick={() => onOpen(f.code)} className="flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground">
          <FilePen className="h-3 w-3" /> {t("forenseCedulaOpen")}
        </button>
      )}
      {f.source_url && (
        <a href={f.source_url} target="_blank" rel="noreferrer" aria-label={t("forenseDraftSource")} className="text-muted-foreground hover:text-foreground">
          <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </li>
  );
}
