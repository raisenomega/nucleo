// Feature de la landing (camelCase) + config de la sección. La landing lee; el editor /web/features escribe.
export type MediaType = "image" | "video";
export type RevealMode = "none" | "mode1" | "mode2";
export interface MarketingFeatureRow {
  id: string; iconName: string;
  titleEs: string; titleEn: string;
  descEs: string; descEn: string;
  bulletsEs: string[]; bulletsEn: string[];
  displayOrder: number; colSpan: number; isActive: boolean; comingSoon: boolean;
  mediaUrl: string | null; mediaType: MediaType | null; revealMode: RevealMode;
  longDescEs: string; longDescEn: string;
  externalUrl: string | null;
}
export interface FeaturesConfig { id: string; eyebrowEs: string; eyebrowEn: string; titleEs: string; titleEn: string }
export type FeatureDraft = Omit<MarketingFeatureRow, "id"> & { id?: string };
