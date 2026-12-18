import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { RecItem } from "@forense/presentation/forense-actions";

const RISK: Record<string, string> = {
  conservative: "bg-emerald-50 text-emerald-700", moderate: "bg-amber-50 text-amber-700",
  aggressive: "bg-red-50 text-red-700", gray_zone: "bg-muted text-muted-foreground",
};
const STATUS: Record<string, string> = {
  proposed: "bg-muted text-muted-foreground", approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700", executed: "bg-primary/10 text-primary",
};

// Fila de una recomendacion: titulo + ahorro + cita + badges (riesgo/estado/CPA) + accion dura si canAct.
// Consentimiento CPA: cuando needCpa (zona de riesgo o modo agresivo), exige marcar la casilla antes de aprobar/ejecutar.
export function ForenseActionRow({ it, mode, canAct, busy, onAct }: {
  it: RecItem; mode: string; canAct: boolean; busy: boolean;
  onAct: (id: string, action: string, reason: string | null, cpaAck: boolean) => void;
}) {
  const { t } = useI18n();
  const [ack, setAck] = useState(false);
  const needCpa = it.requires_cpa || mode === "aggressive";
  const canGo = !busy && (!needCpa || ack);
  const actionable = canAct && (it.status === "proposed" || it.status === "approved");
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold text-foreground">{it.title}</span>
        {it.savings_estimate > 0 && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">{formatCurrency(it.savings_estimate)}</span>}
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${RISK[it.risk] ?? "bg-muted text-muted-foreground"}`}>{t(`forenseDedRisk_${it.risk || "conservative"}` as TranslationKey)}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS[it.status] ?? ""}`}>{t(`forenseActStatus_${it.status}` as TranslationKey)}</span>
        {needCpa && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">{t("forenseActCpa")}</span>}
      </div>
      {it.statute_citation && <p className="mt-2 text-xs text-muted-foreground">{it.statute_citation}</p>}
      {actionable && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {needCpa && (
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />{t("forenseActCpaAck")}
            </label>
          )}
          {it.status === "proposed" && <button type="button" disabled={!canGo} onClick={() => onAct(it.id, "approve", null, ack)} className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseActApprove")}</button>}
          {it.status === "approved" && <button type="button" disabled={!canGo} onClick={() => onAct(it.id, "execute", null, ack)} className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseActExecute")}</button>}
          {it.status === "proposed" && <button type="button" disabled={busy} onClick={() => onAct(it.id, "reject", null, false)} className="rounded-full border border-border px-3 py-1 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseActReject")}</button>}
        </div>
      )}
    </div>
  );
}
