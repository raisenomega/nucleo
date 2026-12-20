import { createFileRoute, Navigate } from "@tanstack/react-router";

// El checkout ahora es inline (usePlatformCheckout → Stripe Checkout real desde las cards / la escalera).
// Esta ruta quedó obsoleta; cualquier enlace viejo redirige a /planes.
export const Route = createFileRoute("/_authenticated/planes/checkout")({ component: () => <Navigate to="/planes" /> });
