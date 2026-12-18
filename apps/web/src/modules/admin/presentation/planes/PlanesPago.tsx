import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { CreditCard } from "lucide-react";
import { AddCardForm } from "@shared/portal/AddCardForm";
import { PlatformCardsList } from "./PlatformCardsList";
import { platformCreateSetupIntent, type PlatformSetup } from "@admin/infrastructure/supabase-platform-pay.repository";

// Sección "Método de pago" de /planes: el CEO del tenant guarda/gestiona su tarjeta frente al Stripe de
// PLATAFORMA (cobro del plan núcleo). Agregar tarjeta = SetupIntent (NO cobra). Reusa AddCardForm + lista.
export function PlanesPago() {
  const { locale, t } = useI18n();
  const en = locale === "en";
  const [setup, setSetup] = useState<PlatformSetup | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [reload, setReload] = useState(0);
  const open = async () => {
    setBusy(true); setErr("");
    const { setup: s, error } = await platformCreateSetupIntent();
    if (error) setErr(error); else setSetup(s);
    setBusy(false);
  };
  const done = () => { setSetup(null); setReload((n) => n + 1); };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h2 className="font-display text-2xl font-bold text-neutral-900 md:text-3xl">{t("pPayMethods")}<span className="text-amber-500">.</span></h2>
      <p className="text-sm text-neutral-500">{en ? "Save the card we charge your plan to. Adding a card does not charge it." : "Guarda la tarjeta con la que cobramos tu plan. Agregar una tarjeta no genera cargo."}</p>
      <PlatformCardsList reloadToken={reload} />
      {err ? <p className="text-sm text-destructive">{err}</p> : null}
      {setup
        ? <AddCardForm publishableKey={setup.publishableKey} clientSecret={setup.clientSecret} onDone={done} />
        : <button type="button" disabled={busy} onClick={() => void open()} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-body font-bold text-primary-foreground disabled:opacity-50"><CreditCard className="h-4 w-4" />{t("pAddCard")}</button>}
    </div>
  );
}
