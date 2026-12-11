import type { TranslationKey } from "./translations.keys";

// AV-GLOBAL namespace (AV-G3 — Antivirus tab of the /security panel, superadmin only).
export const enAvsec = {
  secTabAntivirus: "Antivirus",
  secAvQuarantined: "Quarantined",
  secAvDeferred: "Deferred",
  secAvOversize: "Skipped (large)",
  secAvBackfill: "Backfill (scanned)",
  secAvBucket: "Bucket",
  secAvFile: "File",
  secAvNoEvents: "No antivirus events",
  secAvDetail: "Event detail",
  secAvUploader: "Uploaded by",
  secAvSuspend: "Suspend uploader",
  secAvSuspendConfirm: "Confirm suspension",
  secAvTriage: "Automatic triage",
  secAvTriageReco: "Recommendation",
} satisfies Partial<Record<TranslationKey, string>>;
