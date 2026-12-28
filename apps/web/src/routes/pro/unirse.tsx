import { createFileRoute } from "@tanstack/react-router";
import { ProOnboarding } from "@directorio-public/presentation/ProOnboarding";

// DIR-1d · Onboarding del profesional del Directorio (subdominio). El profesional logueado llena su ficha.
export const Route = createFileRoute("/pro/unirse")({ component: ProOnboarding });
