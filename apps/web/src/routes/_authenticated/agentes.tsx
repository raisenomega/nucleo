import { createFileRoute } from "@tanstack/react-router";
import { AgentCenterPage } from "@cognition/presentation/AgentCenterPage";

export const Route = createFileRoute("/_authenticated/agentes")({ component: AgentCenterPage });
