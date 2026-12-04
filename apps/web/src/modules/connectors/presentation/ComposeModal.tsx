import { useEffect, useState } from "react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useBrand } from "@shared/providers/BrandProvider";
import { MailboxReply } from "@connectors/presentation/MailboxReply";
import { useEmailSignature } from "@connectors/application/useEmailSignature.hook";
import { buildSignature } from "@connectors/application/signature-template";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Modal de "Nuevo mensaje" (redacción desde cero): reusa MailboxReply. Con mailboxId inyecta la firma resuelta (R7a).
export function ComposeModal({ onSend, onSaveDraft, onClose, to0 = "", cc0 = "", bcc0 = "", subject0 = "", html0 = "", atts0 = [], mailboxId }: {
  onSend: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onSaveDraft?: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onClose: () => void; to0?: string; cc0?: string; bcc0?: string; subject0?: string; html0?: string; atts0?: Attach[]; mailboxId?: string;
}) {
  const brand = useBrand(); const { context } = useEmailSignature();
  const inject = !!mailboxId && !html0;
  const [sig, setSig] = useState<string | null>(inject ? null : html0);
  useEffect(() => {
    if (!inject) return; let live = true;
    void (async () => {
      const c = await context(mailboxId as string);
      const html = c?.ok ? buildSignature({ name: c.name ?? "", title: c.title ?? "", phone: c.phone ?? "", socials: c.socials ?? [], department: c.department ?? "", email: c.email ?? "", address: c.address ?? "", company: c.company ?? "", companyPhone: c.company_phone ?? "", avatar: c.avatar ?? "", logo: brand.logoUrl ?? "", primary: brand.theme?.primaryColor ?? "", accent: brand.theme?.accentColor ?? "", baseUrl: window.location.origin }, c.template ?? "classic") : "";
      if (live) setSig(html);
    })();
    return () => { live = false; };
  }, [inject, mailboxId, context, brand.logoUrl, brand.theme?.primaryColor, brand.theme?.accentColor]);
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-5xl">
      <div className="h-[85vh]">
        {sig === null ? <div className="flex h-full items-center justify-center text-sm text-muted-foreground">…</div>
          : <MailboxReply to0={to0} subject0={subject0} cc0={cc0} bcc0={bcc0} html0={sig} atts0={atts0} onSend={onSend} onSaveDraft={onSaveDraft} onClose={onClose} />}
      </div>
    </ScreenModal>
  );
}
