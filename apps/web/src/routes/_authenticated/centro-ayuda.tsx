import { createFileRoute } from "@tanstack/react-router";
import { HelpAdminPage } from "@shared/support/admin/HelpAdminPage";

export const Route = createFileRoute("/_authenticated/centro-ayuda")({ component: HelpAdminPage });
