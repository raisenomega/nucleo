import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { StarRatingDisplay } from "@landing-public/presentation/StarRatingDisplay";
import { replyReview } from "@shared/customers/customer-crm.repository";
import type { DossierReview } from "@shared/customers/customer-dossier";

// Card de reseña (grilla staff). Mismo responder por RLS que Maestro cliente (replyReview).
export function ReviewCard({ review, onChanged }: { review: DossierReview; onChanged: () => void }) {
  const { t } = useI18n();
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const save = async () => { const ok = await replyReview(review.id, text); if (ok) { setReplying(false); setText(""); onChanged(); } };
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 text-sm">
      <div className="flex items-center justify-between">
        <StarRatingDisplay value={review.rating} />
        <span className="text-xs text-muted-foreground">{review.createdAt.slice(0, 10)}</span>
      </div>
      {review.comment && <p className="text-foreground">{review.comment}</p>}
      {review.reply ? (
        <p className="rounded bg-secondary p-2"><span className="font-bold">{t("pBusinessReply")}: </span>{review.reply}</p>
      ) : replying ? (
        <div className="mt-auto flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 rounded border border-border bg-background p-1.5" />
          <button type="button" onClick={() => void save()} className="rounded bg-primary px-2 text-xs font-bold text-primary-foreground">{t("cSendReply")}</button>
        </div>
      ) : (
        <button type="button" onClick={() => { setReplying(true); setText(""); }} className="mt-auto self-start text-xs font-bold text-primary">{t("cReply")}</button>
      )}
    </div>
  );
}
