import type { TranslationKey } from "./translations.keys";

// Namespace AV-GLOBAL (AV-G3 — pestaña Antivirus del panel /security, solo superadmin).
export const esAvsec = {
  secTabAntivirus: "Antivirus",
  secAvQuarantined: "En cuarentena",
  secAvDeferred: "Diferidos",
  secAvOversize: "Omitidos (grandes)",
  secAvBackfill: "Backfill (escaneados)",
  secAvBucket: "Bucket",
  secAvFile: "Archivo",
  secAvNoEvents: "Sin eventos de antivirus",
  secAvDetail: "Detalle del evento",
  secAvUploader: "Subido por",
  secAvSuspend: "Suspender uploader",
  secAvSuspendConfirm: "Confirmar suspensión",
  secAvTriage: "Triage automático",
  secAvTriageReco: "Recomendación",
} satisfies Partial<Record<TranslationKey, string>>;
