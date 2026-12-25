import type { LandingService, ServiceInput, ServiceWithCategory, PricingType } from "@landing/domain/landing.types";
import { cleanHighlights, type ItemHighlight } from "@shared/types/item-highlight.types";

// Fila cruda de tenant_landing_services. gallery_images/highlights: cards-polish #85.
export interface ServiceRow {
  id: string; category_id: string | null; slug: string; name: string; name_en: string | null;
  short_description: string | null; short_description_en: string | null; long_description: string | null; long_description_en: string | null;
  pricing_type: PricingType; price: number | string | null; price_unit: string | null;
  duration_estimate_minutes: number | null; requires_scheduling: boolean;
  primary_image_url: string | null; gallery_images: string[] | null; highlights: ItemHighlight[] | null; landing_hero: Record<string, unknown> | null;
  is_active: boolean; is_featured: boolean; display_order: number;
  meta_title: string | null; meta_title_en: string | null; meta_description: string | null; meta_description_en: string | null; is_published: boolean; cta_label?: string | null;
  badge_label?: string | null; badge_label_en?: string | null;
  form_id?: string | null;
  tenant_landing_categories?: { name: string }[] | { name: string } | null;
}
const catName = (c: ServiceRow["tenant_landing_categories"]): string | null =>
  (Array.isArray(c) ? c[0]?.name : c?.name) ?? null;

export const toLandingService = (r: ServiceRow): ServiceWithCategory => ({
  id: r.id, categoryId: r.category_id, slug: r.slug, name: r.name, nameEn: r.name_en ?? "",
  shortDescription: r.short_description ?? "", shortDescriptionEn: r.short_description_en ?? "", longDescription: r.long_description ?? "", longDescriptionEn: r.long_description_en ?? "",
  pricingType: r.pricing_type, price: r.price == null ? null : Number(r.price), priceUnit: r.price_unit,
  durationEstimateMinutes: r.duration_estimate_minutes, requiresScheduling: r.requires_scheduling,
  primaryImageUrl: r.primary_image_url, galleryImages: r.gallery_images ?? [], highlights: r.highlights ?? [], landingHero: r.landing_hero ?? null,
  isActive: r.is_active, isFeatured: r.is_featured, displayOrder: r.display_order,
  metaTitle: r.meta_title ?? "", metaTitleEn: r.meta_title_en ?? "", metaDescription: r.meta_description ?? "", metaDescriptionEn: r.meta_description_en ?? "", isPublished: r.is_published, ctaLabel: r.cta_label ?? null,
  badgeLabel: r.badge_label ?? "", badgeLabelEn: r.badge_label_en ?? "",
  categoryName: catName(r.tenant_landing_categories), formId: r.form_id ?? null,
});

export const toServiceInput = (s: LandingService): ServiceInput => ({
  categoryId: s.categoryId, slug: s.slug, name: s.name, nameEn: s.nameEn, shortDescription: s.shortDescription, shortDescriptionEn: s.shortDescriptionEn,
  longDescription: s.longDescription, longDescriptionEn: s.longDescriptionEn, pricingType: s.pricingType, price: s.price, priceUnit: s.priceUnit,
  durationEstimateMinutes: s.durationEstimateMinutes, requiresScheduling: s.requiresScheduling,
  primaryImageUrl: s.primaryImageUrl, galleryImages: s.galleryImages, highlights: s.highlights, landingHero: s.landingHero,
  isActive: s.isActive, isFeatured: s.isFeatured, displayOrder: s.displayOrder,
  metaTitle: s.metaTitle, metaTitleEn: s.metaTitleEn, metaDescription: s.metaDescription, metaDescriptionEn: s.metaDescriptionEn, isPublished: s.isPublished, ctaLabel: s.ctaLabel,
  badgeLabel: s.badgeLabel, badgeLabelEn: s.badgeLabelEn, formId: s.formId,
});

export const fromLandingServiceInput = (i: ServiceInput) => ({
  category_id: i.categoryId, slug: i.slug, name: i.name, name_en: i.nameEn || null, short_description: i.shortDescription || null, short_description_en: i.shortDescriptionEn || null,
  long_description: i.longDescription || null, long_description_en: i.longDescriptionEn || null, pricing_type: i.pricingType, price: i.price, price_unit: i.priceUnit || null,
  duration_estimate_minutes: i.durationEstimateMinutes, requires_scheduling: i.requiresScheduling,
  primary_image_url: i.primaryImageUrl, gallery_images: i.galleryImages, highlights: cleanHighlights(i.highlights), landing_hero: i.landingHero,
  is_active: i.isActive, is_featured: i.isFeatured, display_order: i.displayOrder,
  meta_title: i.metaTitle || null, meta_title_en: i.metaTitleEn || null, meta_description: i.metaDescription || null, meta_description_en: i.metaDescriptionEn || null, is_published: i.isPublished, cta_label: i.ctaLabel || null,
  badge_label: i.badgeLabel || null, badge_label_en: i.badgeLabelEn || null, form_id: i.formId,
});
