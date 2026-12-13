import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 — sidebar + honest teaser/upsell + commercial modal).
export const enForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseLine" | "forenseWhat"
  | "forenseCta" | "forenseBarCta" | "forenseClose" | "forenseModalIntro" | "forenseModalWedge" | "forenseModalClose"
  | "forenseBen1" | "forenseBen2" | "forenseBen3" | "forenseBen4" | "forenseBen5" | "forenseBen6"
  | "forenseActiveTitle" | "forenseActiveBody">, string> = {
  navForense: "Forensic Team",
  forenseTag: "Add-on",
  forenseHeadline: "Your forensic tax team, always ready",
  forenseLine: "Forensic Team is a Plans add-on: each month it prepares your period's tax package from your real books — deliverables auto-filled and kept current, without anyone writing them. Due-date alerts are free.",
  forenseWhat: "What is the Forensic Team?",
  forenseCta: "View Plans",
  forenseBarCta: "Learn more",
  forenseClose: "Close",
  forenseModalIntro: "The Forensic Team is your high-end tax add-on. Every month, automatically, it builds your business's tax package from your real books — the work an Auditor, a Controller and a Tax Officer would do by hand, ready and up to date without you lifting a finger.",
  forenseModalWedge: "It doesn't compete with other accounting software. It competes with the manual work that isn't being done today — the work that leaves deductions on the table and catches you with no defense when the audit arrives.",
  forenseModalClose: "Turn it on in Plans. The compliance alert is free; the optimized package unlocks month by month, and you only pay for the months you need.",
  forenseBen1: "Compliance documents auto-filled with your real books, without anyone writing them.",
  forenseBen2: "Detection of missed deductions and overpayment recovery (up to 3 years back).",
  forenseBen3: "Your period's tax package ready every month: sales tax, return, close — always current.",
  forenseBen4: "Pre-audit defense assembled: statutory citations + supporting documentation.",
  forenseBen5: "Orchestrates your Auditor, Controller and Tax Officer: three specialists, one deliverable.",
  forenseBen6: "Due-date alerts (sales tax, returns) always visible and free, whether you pay or not.",
  forenseActiveTitle: "Add-on active",
  forenseActiveBody: "Your monthly Forensic Team sessions will appear here.",
};
