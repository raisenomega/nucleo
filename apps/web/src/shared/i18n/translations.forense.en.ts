import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 — sidebar session + honest teaser/upsell).
export const enForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseLine"
  | "forenseCta" | "forenseBarCta" | "forenseActiveTitle" | "forenseActiveBody">, string> = {
  navForense: "Forensic Team",
  forenseTag: "Add-on",
  forenseHeadline: "Your forensic tax team, always ready",
  forenseLine: "Forensic Team is a Plans add-on: each month it prepares your period's tax package from your real books. Due-date alerts are free.",
  forenseCta: "View Plans",
  forenseBarCta: "Learn more",
  forenseActiveTitle: "Add-on active",
  forenseActiveBody: "Your monthly Forensic Team sessions will appear here.",
};
