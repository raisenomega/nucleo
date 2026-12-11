import { useState } from "react";
import { ShieldAlert, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { AvEvent, IAvRepository } from "@shared/security/domain/security.types";
import { SeverityBadge } from "./SeverityBadge";
import { fmtDate } from "./security.fmt";

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border py-1.5 text-sm">
      <span className="text-muted-foreground">{k}</span><span className="text-right font-bold">{v}</span>
    </div>
  );
}

export function AvEventModal({ e, repo, onClose, onChange }: { e: AvEvent; repo: IAvRepository; onClose: () => void; onChange: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [confirmS, setConfirmS] = useState(false);
  const act = async (fn: () => Promise<boolean>) => { setBusy(true); await fn(); setBusy(false); onChange(); onClose(); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-lg space-y-3 rounded-lg border border-border bg-background p-5" onClick={(ev) => ev.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-foreground"><ShieldAlert className="h-5 w-5" /> {t("secAvDetail")}</h2>
          <button type="button" onClick={onClose} aria-label="close"><X className="h-5 w-5" /></button>
        </div>
        <SeverityBadge level={e.severity} />
        <div>
          <Row k={t("secScannedAt")} v={fmtDate(e.createdAt)} />
          <Row k={t("secReason")} v={e.reason ?? "—"} />
          <Row k={t("secAvBucket")} v={e.bucket ?? "—"} />
          <Row k={t("secAvFile")} v={e.path ?? "—"} />
          <Row k={t("secTenant")} v={e.tenantName ?? "—"} />
          <Row k={t("secAvUploader")} v={e.userName ?? "—"} />
          <Row k={t("secResolved")} v={e.resolved ? t("secResolvedYes") : t("secResolvedNo")} />
        </div>
        {e.triageSummary && (
          <div className="rounded-lg border border-border bg-secondary p-3 text-sm">
            <p className="font-bold text-foreground">{t("secAvTriage")}</p>
            <p className="text-muted-foreground">{e.triageSummary}</p>
            <p className="mt-2 font-bold text-foreground">{t("secAvTriageReco")}</p>
            <p className="text-muted-foreground">{e.triageRecommendation}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-2">
          {!e.resolved && <button type="button" disabled={busy} onClick={() => void act(() => repo.resolveEvent(e.id, "AV"))} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("secResolve")}</button>}
          {e.userId && (confirmS
            ? <button type="button" disabled={busy} onClick={() => void act(() => repo.suspendUser(e.userId as string, e.reason ?? "malware"))} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50">{t("secAvSuspendConfirm")}</button>
            : <button type="button" disabled={busy} onClick={() => setConfirmS(true)} className="rounded-lg border border-red-600 px-3 py-1.5 text-sm font-bold text-red-600">{t("secAvSuspend")}</button>)}
        </div>
      </div>
    </div>
  );
}
