import { createFileRoute } from "@tanstack/react-router";
import { MisNovedadesPage } from "@shared/support/novedades/MisNovedadesPage";

export const Route = createFileRoute("/_authenticated/mis-novedades")({ component: MisNovedadesPage });
