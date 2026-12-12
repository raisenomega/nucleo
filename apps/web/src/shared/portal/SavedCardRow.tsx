import { useI18n } from "@shared/i18n";
import { CreditCard, Trash2 } from "lucide-react";
import type { SavedCard } from "@shared/portal/payment-methods.repository";

// Una fila de tarjeta guardada: marca ····last4 · vence + predeterminada/eliminar.
export function SavedCardRow({ card, busy, onDefault, onRemove }: {
  card: SavedCard; busy: boolean; onDefault: () => void; onRemove: () => void;
}) {
  const { t } = useI18n();
  const isCard = card.type === "card";
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background p-3">
      <div className="flex min-w-0 items-center gap-2">
        <CreditCard className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold capitalize text-foreground">{card.brand}{isCard ? ` ···· ${card.last4}` : ""}</p>
          {isCard ? <p className="text-xs text-muted-foreground">{t("pCardExpires")} {String(card.expMonth).padStart(2, "0")}/{card.expYear}</p> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {card.isDefault
          ? <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-bold text-primary">{t("pCardDefault")}</span>
          : <button type="button" disabled={busy} onClick={onDefault} className="text-xs font-bold text-primary disabled:opacity-50">{t("pMakeDefault")}</button>}
        <button type="button" disabled={busy} onClick={onRemove} aria-label={t("pRemoveCard")} className="text-muted-foreground disabled:opacity-50"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
