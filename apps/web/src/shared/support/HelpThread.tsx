import { useEffect, useState } from "react";
import { Loader2, Send, ArrowLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { HelpBubble } from "@shared/support/HelpBubble";
import { getHelpThread, replyHelp, setHelpStatus, type HelpThreadData } from "@shared/support/help-thread";
import type { TranslationKey } from "@shared/i18n/translations.keys";

const STATUS_KEY: Record<string, TranslationKey> = { open: "hcStatusOpen", answered: "hcStatusAnswered", closed: "hcStatusClosed" };
const STATUS_BTN: { s: string; k: TranslationKey }[] = [{ s: "answered", k: "hcMarkAnswered" }, { s: "closed", k: "hcClose" }, { s: "open", k: "hcReopen" }];

// Hilo de un ticket: cabecera + burbujas (bitacora) + responder. isAdmin habilita cambiar estado.
export function HelpThread({ id, isAdmin, onChanged, onBack }: { id: string; isAdmin: boolean; onChanged?: () => void; onBack?: () => void }) {
  const { t, locale } = useI18n();
  const [data, setData] = useState<HelpThreadData | null>(null);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => void getHelpThread(id).then(setData);
  useEffect(load, [id]);
  const send = async () => {
    if (!body.trim()) return;
    setBusy(true); const ok = await replyHelp(id, body); setBusy(false);
    if (ok) { setBody(""); load(); onChanged?.(); }
  };
  const changeStatus = async (s: string) => { if (await setHelpStatus(id, s)) { load(); onChanged?.(); } };
  if (!data) return <div className="flex flex-1 items-center justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-2">
        {onBack ? <button type="button" aria-label={t("backToHome")} onClick={onBack} className="rounded p-1 text-muted-foreground hover:bg-secondary"><ArrowLeft className="h-4 w-4" /></button> : null}
        <div className="min-w-0 flex-1">
          {data.subject ? <p className="truncate text-sm font-semibold text-foreground">{data.subject}</p> : null}
          <span className="text-xs text-muted-foreground">{t(STATUS_KEY[data.status] ?? "hcStatusOpen")}</span>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-lg border border-border bg-background p-3">
        {data.body ? <HelpBubble role="tenant" body={data.body} /> : null}
        {data.screenshot ? <img src={data.screenshot} alt={data.subject ?? ""} className="max-h-48 w-fit rounded border border-border" /> : null}
        {data.messages.map((m) => <HelpBubble key={m.id} role={m.author_role} body={m.body} at={new Date(m.created_at).toLocaleString(locale)} />)}
      </div>
      {isAdmin ? <div className="flex flex-wrap gap-2">
        {STATUS_BTN.map((b) => <button key={b.s} type="button" onClick={() => void changeStatus(b.s)} className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-secondary">{t(b.k)}</button>)}
      </div> : null}
      <div className="flex items-end gap-2">
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder={t("hcReplyPh")} className="min-w-0 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <button type="button" onClick={() => void send()} disabled={busy || !body.trim()} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</button>
      </div>
    </div>
  );
}
