import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 teaser/modal + FF-2 forensic mode + consent).
export const enForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseLine" | "forenseWhat"
  | "forenseCta" | "forenseBarCta" | "forenseClose" | "forenseModalIntro" | "forenseModalWedge" | "forenseModalClose"
  | "forenseBen1" | "forenseBen2" | "forenseBen3" | "forenseBen4" | "forenseBen5" | "forenseBen6"
  | "forenseModeTitle" | "forenseModeCurrent" | "forenseModeConfigure" | "forenseModeSave"
  | "forenseMode_off" | "forenseMode_conservative" | "forenseMode_aggressive"
  | "forenseConsent1" | "forenseConsent2" | "forenseConsent3"
  | "forenseComplianceTag" | "forenseDue" | "forenseEstimate" | "forenseFormsTitle" | "forenseFormsHint" | "forenseLegalFirst"
  | "forenseTabResumen" | "forenseTabPaquetes" | "forenseTabModo" | "forenseTabFuentes" | "forenseTabDeducciones" | "forenseTabCompartir"
  | "forenseEstadoTitle" | "forenseEstadoBody" | "forenseSoon" | "forenseModoLocked">, string> = {
  navForense: "Forensic Team",
  forenseTag: "Add-on",
  forenseHeadline: "Your forensic tax team, always ready",
  forenseLine: "Forensic Team is a Plans add-on: each month it prepares your period's tax package from your real books — deliverables auto-filled and kept current, without anyone writing them. Due-date alerts are free.",
  forenseWhat: "What is the Forensic Team?",
  forenseCta: "Activate",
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
  forenseModeTitle: "Forensic mode",
  forenseModeCurrent: "Current mode",
  forenseModeConfigure: "Configure mode",
  forenseModeSave: "Save mode",
  forenseMode_off: "Off",
  forenseMode_conservative: "Conservative",
  forenseMode_aggressive: "Aggressive",
  forenseConsent1: "I understand the Forensic Team prepares, analyzes and documents, but does NOT file or sign returns — my CPA or licensed professional does that.",
  forenseConsent2: "I authorize the forensic analysis of my accounting books to detect missed deductions and overpayments.",
  forenseConsent3: "I understand every recommendation requires professional review before execution and is not a substitute for tax advice.",
  forenseComplianceTag: "Compliance alert · Free",
  forenseDue: "Due",
  forenseEstimate: "Estimated obligations this month",
  forenseFormsTitle: "Forms that apply to your business",
  forenseFormsHint: "By your jurisdiction; refined by your connected sources.",
  forenseLegalFirst: "Legal-first",
  forenseTabResumen: "Summary",
  forenseTabPaquetes: "Packages",
  forenseTabModo: "Mode",
  forenseTabFuentes: "Sources",
  forenseTabDeducciones: "Deductions",
  forenseTabCompartir: "Share",
  forenseEstadoTitle: "This month's status (informative, no access)",
  forenseEstadoBody: "The Optimizer hasn't run this period yet. When it's active, you'll see here what package it generated, how many deductions it found and the next run — without revealing the package until you pay the month.",
  forenseSoon: "Coming soon",
  forenseModoLocked: "Available with the add-on active.",
};
