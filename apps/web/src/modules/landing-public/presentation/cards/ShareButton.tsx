import { useState } from "react";
import { Share2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ShareModal } from "@landing-public/presentation/cards/ShareModal";
import type { ItemKind } from "@landing-public/presentation/useItemDetail.hook";

// Trigger de compartir en cada card: ícono share de escritorio (Share2) con currentColor (negro sobre fondo
// claro, blanco sobre oscuro) y fondo transparente. Al click abre ShareModal con las redes. URL: origin + /{kind}/{slug}.
export function ShareButton({ kind, slug, name }: { kind: ItemKind; slug: string; name: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  // ?order=1 → al abrir el link, la página del ítem auto-abre el formulario de pedido+pago de ESE card.
  const url = typeof window !== "undefined" ? `${window.location.origin}/${kind}/${slug}?order=1` : "";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("shareCard")} title={t("shareCard")}
        className="ml-auto inline-flex shrink-0 items-center justify-center bg-transparent p-1 text-current opacity-80 transition hover:opacity-100">
        <Share2 className="h-5 w-5" />
      </button>
      {open && <ShareModal url={url} title={name} onClose={() => setOpen(false)} />}
    </>
  );
}
