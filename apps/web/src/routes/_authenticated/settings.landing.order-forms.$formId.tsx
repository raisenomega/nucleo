import { createFileRoute } from "@tanstack/react-router";
import { OrderFormEditorPage } from "@order-forms/presentation/editor/OrderFormEditorPage";

export const Route = createFileRoute("/_authenticated/settings/landing/order-forms/$formId")({
  component: Page,
  validateSearch: (s: Record<string, unknown>): { from?: string } => ({ from: typeof s.from === "string" ? s.from : undefined }),
});

function Page() {
  const { formId } = Route.useParams();
  const { from } = Route.useSearch();
  return <OrderFormEditorPage formId={formId} backToStyle={from} />;
}
