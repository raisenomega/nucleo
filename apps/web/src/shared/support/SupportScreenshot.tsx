import { useState } from "react";
import { Camera, X, Loader2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { captureScreen } from "@shared/support/support-capture";

// Botón "Capturar pantalla": renderiza la página actual (sin el drawer) a PNG re-encodeado y lo adjunta
// inline. Reemplaza el paperclip — cero archivo del usuario, cero superficie de upload malicioso.
export function SupportScreenshot({ shot, onShot }: { shot: string; onShot: (dataUrl: string) => void }) {
  const { t, locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const capture = async () => {
    setBusy(true); setErr("");
    const r = await captureScreen(locale === "es"); setBusy(false);
    if (r.ok) onShot(r.dataUrl); else setErr(r.reason);
  };
  if (shot) return (
    <div className="flex items-center gap-2">
      <img src={shot} alt={t("supportShot")} className="h-14 w-20 rounded border border-border object-cover" />
      <button type="button" onClick={() => onShot("")} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <X className="h-3.5 w-3.5" />{t("supportShotRemove")}</button>
    </div>
  );
  return (
    <div>
      <button type="button" onClick={() => void capture()} disabled={busy}
        className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-secondary disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}{t("supportShot")}</button>
      {err && <p role="alert" className="mt-1 text-xs text-destructive">{err}</p>}
    </div>
  );
}
