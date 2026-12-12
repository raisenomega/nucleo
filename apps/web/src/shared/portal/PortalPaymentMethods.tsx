import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { PortalCollapsible } from "@shared/portal/PortalCollapsible";
import { AddCardForm } from "@shared/portal/AddCardForm";
import { SavedCardsList } from "@shared/portal/SavedCardsList";
import { createSetupIntent, getPublishableKey } from "@shared/portal/payment-methods.repository";

type St = "idle" | "loading" | "form" | "done" | "err";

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
  const add = async () => {
    setSt("loading");
    const [p, c] = await Promise.all([getPublishableKey(), createSetupIntent()]);
    if (p && c) { setPk(p); setCs(c); setSt("form"); } else setSt("err");
  };
  const btn = "rounded-lg bg-primary text-primary-foreground px-4 py-2 font-body font-bold disabled:opacity-50";
  const done = () => { setSt("done"); setSaved((n) => n + 1); };
  return (
    <PortalCollapsible title={t("pPayMethods")} open={open} onToggle={() => setOpen((v) => !v)}>
      <div className="space-y-3">
        <SavedCardsList reloadToken={saved} />
        {st === "idle" || st === "done" ? <button type="button" onClick={() => void add()} className={btn}>{t("pAddCard")}</button> : null}
        {st === "loading" ? <p className="text-sm text-muted-foreground">{t("pAddCard")}…</p> : null}
        {st === "form" && pk && cs ? <AddCardForm publishableKey={pk} clientSecret={cs} onDone={done} /> : null}
        {st === "done" ? <p className="text-sm text-green-600">{t("pCardSaved")}</p> : null}
        {st === "err" ? <p className="text-sm text-destructive">{t("pPayUnavailable")}</p> : null}
      </div>
    </PortalCollapsible>
  );
}
