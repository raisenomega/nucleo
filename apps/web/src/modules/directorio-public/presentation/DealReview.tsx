import { useState } from "react";
import { Star } from "lucide-react";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import type { DealReview as Review } from "@shared/directorio/deal.types";

// DIR-4f · Reseña del tenant al profesional: estrellas 1-5 + comentario. Muestra la existente (ambos lados) o el form (tenant).
function Stars({ value, onPick }: { value: number; onPick?: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onPick} onClick={() => onPick?.(n)} aria-label={String(n)} className={onPick ? "" : "cursor-default"}>
          <Star className={`h-5 w-5 ${n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

export function DealReview({ lang, side, review, busy, onSubmit }: { lang: RoomLang; side: "tenant" | "pro"; review: Review | null; busy: boolean; onSubmit: (rating: number, comment: string) => Promise<string | null> }) {
  const c = DIR_ROOM_COPY[lang].close;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  if (review) return (
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.reviewTitle}</p>
      <Stars value={review.rating} />
      {review.comment && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">{review.comment}</p>}
    </div>
  );
  if (side !== "tenant") return <p className="text-sm text-muted-foreground">{c.reviewWaitTenant}</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); void onSubmit(rating, comment); }}>
      <p className="mb-2 text-sm font-bold text-foreground">{c.reviewPrompt}</p>
      <Stars value={rating} onPick={setRating} />
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={c.reviewComment} rows={3} className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
      <button type="submit" disabled={busy} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{c.reviewSubmit}</button>
    </form>
  );
}
