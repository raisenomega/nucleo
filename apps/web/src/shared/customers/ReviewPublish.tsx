import { useState } from "react";
import { Megaphone, CheckCircle2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { publishReview } from "@shared/customers/all-reviews.repository";

// Botón Publicar + diálogo honesto: explica QUÉ hace y DÓNDE aparece (testimonios del landing público).
export function ReviewPublish({ reviewId, isPublic, canPublish, onPublished }: {
  reviewId: string; isPublic: boolean; canPublish: boolean; onPublished: () => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (isPublic) return <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5" />{t("revPublished")}</span>;
  if (!canPublish) return null;
  const go = async () => { setBusy(true); const r = await publishReview(reviewId); setBusy(false); setOpen(false); if (r.ok) onPublished(); else window.alert(t("revPublishErr")); };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mt-auto inline-flex items-center gap-1 self-start rounded-lg bg-secondary px-2 py-1 text-xs font-bold text-foreground"><Megaphone className="h-3.5 w-3.5" />{t("revPublish")}</button>
      {open && <CenteredModal title={t("revPublishTitle")} icon={<Megaphone className="h-4 w-4 text-primary" />} onClose={() => setOpen(false)} closeLabel={t("close")}>
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">{t("revPublishBody")}</p>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground"><li>{t("revPublishB1")}</li><li>{t("revPublishB2")}</li><li>{t("revPublishB3")}</li></ul>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-secondary px-3 py-2 text-sm font-bold">{t("cancel")}</button>
            <button type="button" disabled={busy} onClick={() => void go()} className="rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("revPublishConfirm")}</button>
          </div>
        </div>
      </CenteredModal>}
    </>
  );
}
