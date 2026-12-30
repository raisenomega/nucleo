import { useState } from "react";
import { Star } from "lucide-react";
import { DIR_PROFILE_COPY, type DirProfileLang } from "@directorio-public/data/directorio-profile.copy";
import { submitProfessionalReview } from "@shared/directorio/directorio.repository";

// DIR-R33 · Form de reseña directa del tenant (estilo Google Business): estrellas 1-5 + comentario.
export function ProfessionalReviewForm({ lang, slug, onDone }: { lang: DirProfileLang; slug: string; onDone: () => void }) {
  const c = DIR_PROFILE_COPY[lang];
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");

  async function submit() {
    setBusy(true);
    const err = await submitProfessionalReview(slug, rating, comment);
    setBusy(false);
    if (err) { setState("err"); return; }
    setState("ok");
    onDone();
  }

  if (state === "ok") return <p className="mt-3 rounded-lg bg-primary/10 p-3 text-sm text-foreground">{c.reviewThanks}</p>;

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="mt-3 rounded-lg border border-border p-3">
      <p className="mb-2 text-sm font-bold text-foreground">{c.reviewFormTitle}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} aria-label={String(n)}>
            <Star className={`h-6 w-6 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
          </button>
        ))}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={c.reviewPlaceholder} rows={3}
        className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
      {state === "err" && <p className="mt-2 text-sm text-destructive">{c.reviewError}</p>}
      <button type="submit" disabled={busy}
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {busy ? c.reviewSending : c.reviewSubmit}
      </button>
    </form>
  );
}
