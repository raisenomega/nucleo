import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSession } from "@shared/providers/SessionProvider";
import { fetchAllReviews } from "@shared/customers/all-reviews.repository";
import { ReviewCard } from "@shared/customers/ReviewCard";
import type { DossierReview } from "@shared/customers/customer-dossier";

export const Route = createFileRoute("/_authenticated/reviews")({ component: ReviewsPage });

function ReviewsPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const { session } = useSession();
  const [reviews, setReviews] = useState<DossierReview[]>([]);
  const tenantId = session?.tenantId ?? "";
  const load = () => { if (tenantId) void fetchAllReviews(tenantId).then(setReviews); };
  useEffect(load, [tenantId]);
  if (!can("customers", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <h1 className="flex items-center gap-2 font-display text-xl font-bold text-foreground md:text-3xl">
          <Star className="h-6 w-6 text-primary" /> {t("supReviews")}
        </h1>
        <p className="text-xs text-muted-foreground">{t("supReviewsSub")}</p>
      </div>
      {reviews.length === 0 ? <p className="text-sm text-muted-foreground">{t("pNoReviews")}</p> : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => <ReviewCard key={r.id} review={r} onChanged={load} />)}
        </div>
      )}
    </div>
  );
}
