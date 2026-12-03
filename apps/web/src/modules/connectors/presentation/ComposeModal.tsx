import { ScreenModal } from "@shared/components/ScreenModal";
import { MailboxReply } from "@connectors/presentation/MailboxReply";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Modal de "Nuevo mensaje" (redacción desde cero): reusa MailboxReply sin original.
export function ComposeModal({ onSend, onSaveDraft, onClose, to0 = "" }: {
  onSend: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onSaveDraft?: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onClose: () => void; to0?: string;
}) {
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-5xl">
      <div className="h-[85vh]"><MailboxReply to0={to0} subject0="" onSend={onSend} onSaveDraft={onSaveDraft} onClose={onClose} /></div>
    </ScreenModal>
  );
}
