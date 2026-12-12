import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { PortalCollapsible } from "@shared/portal/PortalCollapsible";
import { AddCardForm } from "@shared/portal/AddCardForm";
import { AddMethodForm } from "@shared/portal/AddMethodForm";
import { SavedCardsList } from "@shared/portal/SavedCardsList";
import { createSetupIntent, createSetupIntentApm, getPublishableKey } from "@shared/portal/payment-methods.repository";

type St = "idle" | "loading" | "form" | "apm" | "done" | "err";

// R-Pay1/R-Pay2: bloque retráctil "Método de pago" — lista tarjetas guardadas + agregar (Stripe Elements inline).
export function PortalPaymentMethods() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [st, setSt] = useState<St>("idle");
  const [pk, setPk] = useState<string | null>(null);
  const [cs, setCs] = useState<string | null>(null);
  const [saved, setSaved] = useState(0);
  // Regreso del redirect de Stripe (Link/wallets confirman fuera de la página): mostrar el resultado y refrescar la lista.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const status = p.get("redirect_status");
    if (!p.get("setup_intent") && !status) return;
    setOpen(true);
    if (status === "succeeded") { setSt("done"); setSaved((n) => n + 1); } else setSt("err");
    window.history.replaceState({}, "", window.location.pathname);
  }, []);
  const start = async (apm: boolean) => {
    setSt("loading");
    const [p, c] = await Promise.all([getPublishableKey(), apm ? createSetupIntentApm() : createSetupIntent()]);
    if (p && c) { setPk(p); setCs(c); setSt(apm ? "apm" : "form"); } else setSt("err");
  };
  const btn = "rounded-lg bg-primary text-primary-foreground px-4 py-2 font-body font-bold disabled:opacity-50";
  const link = "text-sm font-bold text-primary disabled:opacity-50";
  const done = () => { setSt("done"); setSaved((n) => n + 1); };
  return (
    <PortalCollapsible title={t("pPayMethods")} open={open} onToggle={() => setOpen((v) => !v)}>
      <div className="space-y-3">
        <SavedCardsList reloadToken={saved} />
        {st === "idle" || st === "done" ? (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void start(false)} className={btn}>{t("pAddCard")}</button>
            <button type="button" onClick={() => void start(true)} className={link}>{t("pNewMethod")}</button>
          </div>
        ) : null}
        {st === "loading" ? <p className="text-sm text-muted-foreground">{t("pAddCard")}…</p> : null}
        {st === "form" && pk && cs ? <AddCardForm publishableKey={pk} clientSecret={cs} onDone={done} /> : null}
        {st === "apm" && pk && cs ? <AddMethodForm publishableKey={pk} clientSecret={cs} onDone={done} /> : null}
        {st === "done" ? <p className="text-sm text-green-600">{t("pCardSaved")}</p> : null}
        {st === "err" ? <p className="text-sm text-destructive">{t("pPayUnavailable")}</p> : null}
      </div>
    </PortalCollapsible>
  );
}
