import { Sparkles, Check, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMensajeDelDia } from "@shared/biblia/useMensajeDelDia.hook";

// Banner in-app del mensaje del día: sale solo y queda FIJO hasta que el usuario lo cierra con [x] (sin
// obligación). "Amén / Recibido" = contestar (no vuelve ese día). Si cierra sin contestar, reaparece 1 vez
// más pasadas ~4h. Se monta global en AppLayout; se oculta solo (devuelve null) cuando no corresponde.
export function MensajeDelDiaBanner() {
  const { t } = useI18n();
  const { visible, passage, dismiss, amen } = useMensajeDelDia();
  if (!visible || !passage) return null;
  return (
    <div className="fixed bottom-4 right-4 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-card p-4 shadow-xl">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary"><Sparkles className="h-4 w-4" />{t("bibliaVod")}</span>
        <button type="button" onClick={() => void dismiss()} title={t("bibliaClose")}
          className="rounded p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground"><X className="h-4 w-4" /></button>
      </div>
      <p className="text-sm leading-relaxed text-foreground">{passage.verses.map((v) => v.text).join(" ")}</p>
      <p className="mt-1 text-sm font-bold text-primary">{passage.reference}</p>
      <button type="button" onClick={() => void amen()}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground transition hover:opacity-90">
        <Check className="h-4 w-4" />{t("bibliaAmen")}
      </button>
    </div>
  );
}
