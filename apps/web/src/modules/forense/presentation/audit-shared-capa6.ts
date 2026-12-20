import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { Capa6Payload } from "@forense/presentation/forense-share-public";
import { buildReconciliation } from "@forense/domain/bs-reconciliation";
import { detectConflicts } from "@forense/domain/segregation";
import { suggestThresholds } from "@forense/domain/internal-control";
import { CLOSE_TASKS } from "@forense/domain/month-end-close";
import { PBC_ITEMS } from "@forense/domain/pbc-list";
import type { PmData } from "@forense/domain/policy-manual";
import { bsReconciliationMd } from "@forense/presentation/bs-reconciliation-md";
import { monthEndCloseMd } from "@forense/presentation/month-end-close-md";
import { pbcListMd } from "@forense/presentation/pbc-list-md";
import { segregationMd } from "@forense/presentation/segregation-md";
import { internalControlMd } from "@forense/presentation/internal-control-md";
import { policyManualMd } from "@forense/presentation/policy-manual-md";

type T = (k: TranslationKey) => string;
export type Capa6Doc = { title: string; md: string };

// FF-12b2 · Builder PURO de los 6 docs Capa 6 para la vista pública del auditor. Reusa los 6 *-md.ts + los
// templates de dominio; solo consume el estado por tenant que trajo forense_share_open. Cero duplicación.
export function buildCapa6Docs(c: Capa6Payload, period: string, locale: string, t: T, disc: string): Capa6Doc[] {
  const out: Capa6Doc[] = [];
  if (c.bs && !c.bs.error) {
    const lines = buildReconciliation(c.bs, c.oi?.items ?? []);
    out.push({ title: t("forenseAuditConcil"), md: bsReconciliationMd(`${t("forenseBsrTitle")} — ${period}`, period, lines, c.oi?.open_total ?? 0,
      { book: t("forenseBsrBook"), reconciling: t("forenseBsrReconciling"), adjusted: t("forenseBsrAdjusted"), openTotal: t("forenseBsrOpenTotal"), asOf: t("forenseBsrAsOf") }, disc) });
  }
  const cm: Record<string, string> = {};
  for (const i of c.close?.items ?? []) cm[i.task_code] = i.status;
  out.push({ title: t("forenseAuditCierre"), md: monthEndCloseMd(`${t("forenseCloseTitle")} — ${period}`, period, cm, locale,
    { progress: t("forenseCloseProgress"), statusLabel: (s) => t(`forenseCloseStatus_${s}` as TranslationKey) }, CLOSE_TASKS.filter((x) => cm[x.code] === "done").length, CLOSE_TASKS.length, disc) });
  const pm: Record<string, string> = {};
  for (const i of c.pbc?.items ?? []) pm[i.item_code] = i.status;
  out.push({ title: t("forenseAuditPbc"), md: pbcListMd(`${t("forensePbcTitle")} — ${period}`, period, pm, locale,
    { progress: t("forensePbcProgress"), statusLabel: (s) => t(`forensePbcStatus_${s}` as TranslationKey) }, PBC_ITEMS.filter((x) => pm[x.code] === "ready").length, PBC_ITEMS.length, disc) });
  const sm: Record<string, { personId: string; personName: string }> = {};
  for (const i of c.seg?.items ?? []) if (i.person_id) sm[i.function_code] = { personId: i.person_id, personName: i.person_name ?? "" };
  out.push({ title: t("forenseAuditSeg"), md: segregationMd(t("forenseSegTitle"), sm, locale, detectConflicts(sm),
    { unassigned: t("forenseSegUnassigned"), functions: t("forenseSegFunctions"), conflicts: t("forenseSegConflicts"), none: t("forenseSegNoConflicts"), critical: t("forenseSegCritical"), minor: t("forenseSegMinor") }, disc) });
  const th = c.ic?.has_row ? { dualAuth: Number(c.ic.dual_auth_threshold ?? 0), pettyCash: Number(c.ic.petty_cash_limit ?? 0) } : suggestThresholds(0);
  out.push({ title: t("forenseAuditIc"), md: internalControlMd(t("forenseIcTitle"), locale, th, disc) });
  const pmd: PmData = { basis: c.pm?.accounting_basis ?? "cash", costing: c.pm?.costing_method ?? "weighted_avg", weekly: Number(c.pm?.weekly_hours_limit ?? 40), ot: Number(c.pm?.overtime_multiplier ?? 1.5), framework: c.pm?.framework ?? "us_gaap" };
  const now = new Date(); const issued = now.toISOString().slice(0, 10);
  const next = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString().slice(0, 10);
  out.push({ title: t("forenseAuditPm"), md: policyManualMd(`${t("forensePmTitle")} — ${issued}`, locale, pmd,
    { issued: t("forensePmIssued"), nextReview: t("forensePmNextReview"), signature: t("forensePmSignature") }, issued, next, disc) });
  return out;
}
