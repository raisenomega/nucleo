// BC landing — estilo visual de la landing pública. Puro (sin infra).
import type { Result } from "@landing/domain/landing.types";

// Estilos que RENDERIZAN hoy. Los futuros se agregan acá y al CHECK de la migración, por rebanada.
export type LandingStyle = "clasico" | "moderno" | "minimal" | "boutique" | "corporativo";
export const LANDING_STYLE_DEFAULT: LandingStyle = "clasico";

export interface ILandingStyleRepository {
  get(): Promise<LandingStyle>;
  set(tenantId: string, style: LandingStyle): Promise<Result>;
}
