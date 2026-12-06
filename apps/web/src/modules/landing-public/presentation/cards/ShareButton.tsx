import { useState } from "react";
import { Forward, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ItemKind } from "@landing-public/presentation/useItemDetail.hook";

// Botón compartir (estilo YouTube Shorts): flecha que toma el color del tema (currentColor → negra sobre fondo
// claro, blanca sobre oscuro) y fondo transparente. navigator.share abre la hoja nativa (cualquier red social);
// fallback: copiar el link al portapapeles. URL pública del ítem: origin + /{kind}/{slug}.
export function ShareButton({ kind, slug, name }: { kind: ItemKind; slug: string; name: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  async function share(): Promise<void> {
    const url = `${window.location.origin}/${kind}/${slug}`;
    try {
      if (typeof navigator.share === "function") { await navigator.share({ title: name, url }); return; }
      await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch { /* usuario canceló o permiso denegado: no-op */ }
  }
  return (
    <button type="button" onClick={() => void share()} aria-label={copied ? t("linkCopied") : t("shareCard")} title={copied ? t("linkCopied") : t("shareCard")}
      className="ml-auto inline-flex shrink-0 items-center justify-center bg-transparent p-1 text-current opacity-80 transition hover:opacity-100">
      {copied ? <Check className="h-5 w-5" /> : <Forward className="h-5 w-5" />}
    </button>
  );
}
