import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 — sidebar session + honest teaser/upsell).
export const enForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseIntro"
  | "forenseB1" | "forenseB2" | "forenseB3" | "forenseCta" | "forenseNote"
  | "forenseActiveTitle" | "forenseActiveBody">, string> = {
  navForense: "Forensic Team",
  forenseTag: "Add-on",
  forenseHeadline: "Your forensic tax team, always ready",
  forenseIntro: "Turn on the add-on and every month NÚCLEO prepares your period's tax package (sales tax, return, close), finds missed deductions and builds your pre-audit defense — orchestrating your Auditor, Controller and Tax Officer.",
  forenseB1: "Compliance documents auto-filled with your real books.",
  forenseB2: "Deduction detection and overpayment recovery (up to 3 years back).",
  forenseB3: "Due-date alerts (sales tax, returns) always visible, free.",
  forenseCta: "View Plans",
  forenseNote: "Requires double-entry Accounting on. The compliance alert is free; the optimized package unlocks per month.",
  forenseActiveTitle: "Add-on active",
  forenseActiveBody: "Your monthly Forensic Team sessions will appear here.",
};
