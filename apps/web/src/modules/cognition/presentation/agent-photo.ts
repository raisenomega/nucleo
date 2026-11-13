// Ruta pública de la foto del agente (servida desde apps/web/public/agents/<code>.jpg).
export const agentPhoto = (code: string): string => `/agents/${code}.jpg`;
