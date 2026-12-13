import { useEffect, useState } from "react";
import { CustomerReviewsAdmin } from "@shared/customers/CustomerReviewsAdmin";
import { fetchAllReviews } from "@shared/customers/all-reviews.repository";
import type { DossierReview } from "@shared/customers/customer-dossier";

// Panel staff de todas las reseñas del tenant. Reusa CustomerReviewsAdmin (mismo responder por RLS).
// Coexiste con el de Maestro cliente: misma lógica, distinto origen de datos (tenant-wide vs por cliente).
export function AllReviewsPanel({ tenantId }: { tenantId: string }) {
  const [reviews, setReviews] = useState<DossierReview[]>([]);
  const load = () => { if (tenantId) void fetchAllReviews(tenantId).then(setReviews); };
  useEffect(load, [tenantId]);
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <CustomerReviewsAdmin reviews={reviews} onChanged={load} />
    </div>
  );
}
