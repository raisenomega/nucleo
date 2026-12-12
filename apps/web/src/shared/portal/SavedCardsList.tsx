import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { SavedCardRow } from "@shared/portal/SavedCardRow";
import { listPaymentMethods, detachPaymentMethod, setDefaultPaymentMethod, type SavedCard } from "@shared/portal/payment-methods.repository";

// Lista de tarjetas guardadas (desde Stripe) — visible en cualquier dispositivo del mismo cliente.
export function SavedCardsList({ reloadToken }: { reloadToken: number }) {
  const { t } = useI18n();
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [busy, setBusy] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    setBusy(true);
    listPaymentMethods().then((r) => { if (on) { setCards(r); setBusy(false); } });
    return () => { on = false; };
  }, [reloadToken, tick]);
  const onDefault = async (id: string) => { setBusy(true); await setDefaultPaymentMethod(id); setTick((n) => n + 1); };
  const onRemove = async (id: string) => { if (!window.confirm(t("pRemoveCardQ"))) return; setBusy(true); await detachPaymentMethod(id); setTick((n) => n + 1); };
  if (!cards.length) return <p className="text-sm text-muted-foreground">{t("pNoCards")}</p>;
  return (
    <div className="space-y-2">
      {cards.map((c) => <SavedCardRow key={c.id} card={c} busy={busy} onDefault={() => void onDefault(c.id)} onRemove={() => void onRemove(c.id)} />)}
    </div>
  );
}
