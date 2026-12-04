import { ScreenModal } from "@shared/components/ScreenModal";
import { MailboxReply } from "@connectors/presentation/MailboxReply";
import { useResolvedSignature } from "@connectors/application/useResolvedSignature.hook";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Modal de "Nuevo mensaje" (redacción desde cero): reusa MailboxReply. Con mailboxId inyecta la firma resuelta (R7a).
export function ComposeModal({ onSend, onSaveDraft, onClose, to0 = "", cc0 = "", bcc0 = "", subject0 = "", html0 = "", atts0 = [], mailboxId }: {
  onSend: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onSaveDraft?: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onClose: () => void; to0?: string; cc0?: string; bcc0?: string; subject0?: string; html0?: string; atts0?: Attach[]; mailboxId?: string;
}) {
  const inject = !!mailboxId && !html0;
  const resolved = useResolvedSignature(mailboxId, inject);
  const sig = inject ? resolved : html0;
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-5xl">
      <div className="h-[85vh]">
        {sig === null ? <div className="flex h-full items-center justify-center text-sm text-muted-foreground">…</div>
          : <MailboxReply to0={to0} subject0={subject0} cc0={cc0} bcc0={bcc0} html0={sig} atts0={atts0} onSend={onSend} onSaveDraft={onSaveDraft} onClose={onClose} />}
      </div>
    </ScreenModal>
  );
}
