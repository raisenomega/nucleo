import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { SavedCardRow } from "@shared/portal/SavedCardRow";
import type { SavedCard } from "@shared/portal/payment-methods.repository";
import {
  platformListPaymentMethods, platformDetachPaymentMethod, platformSetDefaultPaymentMethod,
} from "@admin/infrastructure/supabase-platform-pay.repository";

// Lista de tarjetas del tenant (Stripe plataforma). Reusa SavedCardRow; RPC platform_* gateadas por CEO.
export function PlatformCardsList({ reloadToken }: { reloadToken: number }) {
  const { t } = useI18n();
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [busy, setBusy] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    setBusy(true);
    platformListPaymentMethods().then((r) => { if (on) { setCards(r); setBusy(false); } });
    return () => { on = false; };
  }, [reloadToken, tick]);
  const onDefault = async (id: string) => { setBusy(true); await platformSetDefaultPaymentMethod(id); setTick((n) => n + 1); };
  const onRemove = async (id: string) => { if (!window.confirm(t("pRemoveCardQ"))) return; setBusy(true); await platformDetachPaymentMethod(id); setTick((n) => n + 1); };
  if (!cards.length) return <p className="text-sm text-muted-foreground">{t("pNoCards")}</p>;
  return (
    <div className="space-y-2">
      {cards.map((c) => <SavedCardRow key={c.id} card={c} busy={busy} onDefault={() => void onDefault(c.id)} onRemove={() => void onRemove(c.id)} />)}
    </div>
  );
}
