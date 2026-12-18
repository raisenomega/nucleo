import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { AddCardForm } from "@shared/portal/AddCardForm";
import { AddMethodForm } from "@shared/portal/AddMethodForm";
import { PlatformCardsList } from "./PlatformCardsList";
import { platformCreateSetupIntent, platformCreateSetupIntentApm, type PlatformSetup } from "@admin/infrastructure/supabase-platform-pay.repository";

type St = "idle" | "loading" | "form" | "apm" | "done" | "err";

// A1.1/A1.3: "Método de pago" del tenant frente a la PLATAFORMA. Espejo de PortalPaymentMethods del
// cliente: guardar tarjeta (CardElement, no cobra) + "Otro método" (PaymentElement: Link/wallets, confirma
// vía redirect). Al volver del redirect (?redirect_status) refresca la lista. Reusa AddCardForm/AddMethodForm.
export function PlanesPago() {
  const { locale, t } = useI18n();
  const en = locale === "en";
  const [st, setSt] = useState<St>("idle");
  const [setup, setSetup] = useState<PlatformSetup | null>(null);
  const [errMsg, setErrMsg] = useState("");
  const [saved, setSaved] = useState(0);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const status = p.get("redirect_status");
    if (!p.get("setup_intent") && !status) return;
    if (status === "succeeded") { setSt("done"); setSaved((n) => n + 1); } else setSt("err");
    window.history.replaceState({}, "", window.location.pathname);
  }, []);
  const start = async (apm: boolean) => {
    setSt("loading"); setErrMsg("");
    const { setup: s, error } = await (apm ? platformCreateSetupIntentApm() : platformCreateSetupIntent());
    if (s) { setSetup(s); setSt(apm ? "apm" : "form"); } else { setErrMsg(error ?? ""); setSt("err"); }
  };
  const done = () => { setSetup(null); setSt("done"); setSaved((n) => n + 1); };
  const btn = "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-body font-bold text-primary-foreground disabled:opacity-50";
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h2 className="font-display text-2xl font-bold text-neutral-900 md:text-3xl">{t("pPayMethods")}<span className="text-amber-500">.</span></h2>
      <p className="text-sm text-neutral-500">{en ? "Save the method we charge your plan to. Adding a method does not charge it." : "Guarda el método con el que cobramos tu plan. Agregar un método no genera cargo."}</p>
      <PlatformCardsList reloadToken={saved} />
      {st === "idle" || st === "done" ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void start(false)} className={btn}>{t("pAddCard")}</button>
          <button type="button" onClick={() => void start(true)} className="text-sm font-bold text-primary">{t("pNewMethod")}</button>
        </div>
      ) : null}
      {st === "loading" ? <p className="text-sm text-neutral-500">{t("pAddCard")}…</p> : null}
      {st === "form" && setup ? <AddCardForm publishableKey={setup.publishableKey} clientSecret={setup.clientSecret} onDone={done} /> : null}
      {st === "apm" && setup ? <AddMethodForm publishableKey={setup.publishableKey} clientSecret={setup.clientSecret} onDone={done} /> : null}
      {st === "done" ? <p className="text-sm text-green-600">{t("pCardSaved")}</p> : null}
      {st === "err" ? <p className="text-sm text-destructive">{errMsg || t("pPayUnavailable")}</p> : null}
    </div>
  );
}
