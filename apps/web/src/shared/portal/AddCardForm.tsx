import { useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useI18n } from "@shared/i18n";

// Campo de tarjeta PURO (CardElement) — sin Stripe Link. La tarjeta se adjunta al Customer como
// type=card → listable/eliminable por el negocio, igual en desktop y móvil.
function Inner({ clientSecret, onDone }: { clientSecret: string; onDone: () => void }) {
  const { t } = useI18n();
  const stripe = useStripe(); const elements = useElements();
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const card = elements?.getElement(CardElement);
    if (!stripe || !card) return;
    setBusy(true); setErr("");
    const { error } = await stripe.confirmCardSetup(clientSecret, { payment_method: { card } });
    setBusy(false);
    if (error) setErr(error.message || t("pSaveError")); else onDone();
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="rounded-lg border border-border bg-background p-3"><CardElement options={{ hidePostalCode: true }} /></div>
      {err ? <p className="text-sm text-destructive">{err}</p> : null}
      <button type="submit" disabled={busy} className="rounded-lg bg-primary text-primary-foreground px-4 py-2 font-body font-bold disabled:opacity-50">{t("pSaveCard")}</button>
    </form>
  );
}

export function AddCardForm({ publishableKey, clientSecret, onDone }: { publishableKey: string; clientSecret: string; onDone: () => void }) {
  const stripePromise = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <Elements stripe={stripePromise}>
      <Inner clientSecret={clientSecret} onDone={onDone} />
    </Elements>
  );
}
