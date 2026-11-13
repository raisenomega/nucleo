import { createFileRoute } from "@tanstack/react-router";
import { AgentAccessAdminPage } from "@cognition/presentation/AgentAccessAdminPage";

export const Route = createFileRoute("/_authenticated/tenants")({ component: AgentAccessAdminPage });
