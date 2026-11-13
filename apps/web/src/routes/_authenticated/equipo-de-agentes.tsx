import { createFileRoute } from "@tanstack/react-router";
import { AgentMarketplacePage } from "@cognition/presentation/AgentMarketplacePage";

export const Route = createFileRoute("/_authenticated/equipo-de-agentes")({ component: AgentMarketplacePage });
