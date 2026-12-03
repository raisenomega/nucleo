import { useEffect, useState } from "react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { ComposeModal } from "@connectors/presentation/ComposeModal";
import type { Attach, AttMeta, InboxMsg } from "@connectors/application/useMailboxInbox.hook";

type Pre = { to: string; cc: string; bcc: string; subject: string; html: string; atts: Attach[] };
type Body = { text: string; html: string; attachments: AttMeta[]; to: string; cc: string; bcc: string };
type Fn = (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;

// R5b: reabre un borrador en el compositor con todo precargado; al guardar/enviar con éxito, borra el borrador anterior.
export function DraftComposeModal({ mailboxId, draft, folder, loadBody, loadAtt, onSend, onSaveDraft, onDeleteOld, onClose }: {
  mailboxId: string; draft: InboxMsg; folder: string;
  loadBody: (id: string, uid: string, folder: string) => Promise<Body>;
  loadAtt: (id: string, uid: string, idx: number, folder: string) => Promise<Attach | null>;
  onSend: Fn; onSaveDraft: Fn; onDeleteOld: () => void; onClose: () => void;
}) {
  const [pre, setPre] = useState<Pre | null>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      const b = await loadBody(mailboxId, draft.uid, folder);
      const atts = (await Promise.all((b.attachments ?? []).map((m) => loadAtt(mailboxId, draft.uid, m.idx, folder)))).filter(Boolean) as Attach[];
      if (live) setPre({ to: b.to, cc: b.cc, bcc: b.bcc, subject: draft.subject, html: b.html || b.text, atts });
    })();
    return () => { live = false; };
  }, [mailboxId, draft, folder, loadBody, loadAtt]);
  const done = (p: Promise<string>) => p.then((e) => { if (!e) onDeleteOld(); return e; });
  if (!pre) return <ScreenModal onClose={onClose} widthClass="md:max-w-5xl"><div className="flex h-[85vh] items-center justify-center text-sm text-muted-foreground">…</div></ScreenModal>;
  return <ComposeModal to0={pre.to} cc0={pre.cc} bcc0={pre.bcc} subject0={pre.subject} html0={pre.html} atts0={pre.atts} onClose={onClose}
    onSend={(to, cc, bcc, s, h, a) => done(onSend(to, cc, bcc, s, h, a))}
    onSaveDraft={(to, cc, bcc, s, h, a) => done(onSaveDraft(to, cc, bcc, s, h, a))} />;
}
