import { useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useI18n } from "@shared/i18n";

// Confirma el SetupIntent -> Stripe adjunta el PaymentMethod (tarjeta/wallet) al Customer. No guardamos el número.
function Inner({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const stripe = useStripe(); const elements = useElements();
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true); setErr("");
    const { error } = await stripe.confirmSetup({ elements, confirmParams: { return_url: window.location.href }, redirect: "if_required" });
    setBusy(false);
    if (error) setErr(error.message || t("pSaveError")); else onDone();
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <PaymentElement />
      {err ? <p className="text-sm text-destructive">{err}</p> : null}
      <button type="submit" disabled={busy} className="rounded-lg bg-primary text-primary-foreground px-4 py-2 font-body font-bold disabled:opacity-50">{t("pSaveCard")}</button>
    </form>
  );
}

export function AddCardForm({ publishableKey, clientSecret, onDone }: { publishableKey: string; clientSecret: string; onDone: () => void }) {
  const stripePromise = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <Inner onDone={onDone} />
    </Elements>
  );
}
