import { createFileRoute } from "@tanstack/react-router";
import { AgentesPage } from "@cognition/presentation/AgentesPage";

export const Route = createFileRoute("/_authenticated/agentes")({ component: AgentesPage });
