// BC landing — contenido de la sección "Quiénes somos" del sitio público. Puro (sin infra).
import type { Result } from "@landing/domain/landing.types";

export interface LandingAbout {
  titleEs: string; titleEn: string; textEs: string; textEn: string; imageUrl: string | null;
}
export const LANDING_ABOUT_EMPTY: LandingAbout = { titleEs: "", titleEn: "", textEs: "", textEn: "", imageUrl: null };

export interface ILandingAboutRepository {
  get(): Promise<LandingAbout>;
  save(tenantId: string, about: LandingAbout): Promise<Result>;
}
