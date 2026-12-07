import { createFileRoute } from "@tanstack/react-router";
import { StrategicPlanPage } from "@admin/presentation/strategic-plan/StrategicPlanPage";

// Valores de la empresa = Plan Estratégico en Una Página (OPSP). Contenido en StrategicPlanPage.
export const Route = createFileRoute("/_authenticated/company-values")({ component: StrategicPlanPage });
