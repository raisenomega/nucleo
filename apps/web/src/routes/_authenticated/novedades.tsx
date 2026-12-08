import { createFileRoute } from "@tanstack/react-router";
import { NovedadesPage } from "@shared/support/novedades/NovedadesPage";

export const Route = createFileRoute("/_authenticated/novedades")({ component: NovedadesPage });
