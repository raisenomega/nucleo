// Persona de la anfitriona del Centro de Ayuda. Es identidad de PRODUCTO núcleo (no marca de cliente),
// por eso vive en src igual que `cognition/domain/agent-personas.ts`. Guía de navegación: NO ve datos
// del tenant ni ejecuta acciones como los agentes con roles de la compañía (eso es otro scope).
export const SUPPORT_HOST = {
  name: "Sophia Soler",
  photo: "/support/sophia.jpg",
} as const;
