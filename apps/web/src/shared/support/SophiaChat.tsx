import { useState } from "react";
import { Send } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SupportScreenshot } from "@shared/support/SupportScreenshot";

type Msg = { me: boolean; body: string };

// Modo Sophia (autónomo). S3.1: shell del chat — saludo + input + captura + enviar fijos abajo.
// La guía real (mapa de navegación por palabra clave) llega en S3.2; aquí responde un holding amable.
export function SophiaChat() {
  const { t } = useI18n();
  const [msgs, setMsgs] = useState<Msg[]>([{ me: false, body: t("sophiaGreeting") }]);
  const [body, setBody] = useState("");
  const [shot, setShot] = useState("");
  const send = () => {
    if (!body.trim()) return;
    setMsgs((m) => [...m, { me: true, body }, { me: false, body: t("sophiaHolding") }]);
    setBody(""); setShot("");
  };
  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-lg px-3 py-2 text-sm text-foreground ${m.me ? "self-end bg-primary/10" : "self-start bg-secondary"}`}>{m.body}</div>
        ))}
      </div>
      <SupportScreenshot shot={shot} onShot={setShot} />
      <div className="flex items-end gap-2">
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder={t("sophiaPlaceholder")}
          className="min-w-0 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none" />
        <button type="button" onClick={send} disabled={!body.trim()} aria-label={t("supportSend")}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
