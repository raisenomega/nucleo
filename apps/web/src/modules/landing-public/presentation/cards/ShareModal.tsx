import { useState } from "react";
import { X, Link2, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SHARE_TARGETS } from "@landing-public/presentation/cards/share-targets";

// Pop-up pequeño para compartir la card: grid de redes con su logo oficial (abre el intent web de cada una en
// pestaña nueva → app en móvil / web en escritorio) + opción de copiar el link. Se cierra al elegir o fuera.
export function ShareModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  async function copy(): Promise<void> {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* noop */ }
  }
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-xs rounded-2xl bg-card p-4 text-foreground shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <span className="font-bold">{t("shareCard")}</span>
          <button type="button" onClick={onClose} aria-label={t("close")} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid grid-cols-4 gap-3 text-center">
          {SHARE_TARGETS.map((s) => (
            <a key={s.key} href={s.href(url, title)} target="_blank" rel="noopener noreferrer" onClick={onClose} className="flex flex-col items-center gap-1 text-xs text-foreground">
              <span className={`grid h-12 w-12 place-items-center rounded-full text-white ${s.cls}`}>{s.icon}</span>
              {s.label}
            </a>
          ))}
          <button type="button" onClick={() => void copy()} className="flex flex-col items-center gap-1 text-xs text-foreground">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-foreground">{copied ? <Check className="h-6 w-6" /> : <Link2 className="h-6 w-6" />}</span>
            {copied ? t("linkCopied") : t("copyLink")}
          </button>
        </div>
      </div>
    </div>
  );
}
