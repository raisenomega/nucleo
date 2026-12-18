import { PM_TITLES, pmFramework, pmMethod, pmRevenue, pmExpense, pmInventory, pmPayroll, type PmData, type PmLine } from "@forense/domain/policy-manual";
import { PM_DEPRECIATION, PM_ARAP, PM_CASH, PM_CHANGES } from "@forense/domain/policy-manual-text";

// Manual de Políticas en markdown (render + PDF): las 10 secciones = título canónico + cuerpo (derivado de los
// ajustes del tenant o texto canónico). Pie: emisión + próxima revisión + firma del dueño + disclaimer.
export function policyManualMd(
  title: string, locale: string, d: PmData,
  L: { issued: string; nextReview: string; signature: string }, issued: string, nextReview: string, disclaimer: string,
): string {
  const en = locale === "en"; const pick = (l: PmLine) => (en ? l.en : l.es);
  const bodies: PmLine[] = [
    pmFramework(d.framework), pmMethod(d.basis), pmRevenue(d.basis), pmExpense(d.basis),
    PM_DEPRECIATION, pmInventory(d.costing), PM_ARAP, pmPayroll(d.weekly, d.ot), PM_CASH, PM_CHANGES,
  ];
  const sections = PM_TITLES.map((titleLine, i) => `## ${pick(titleLine)}\n\n${pick(bodies[i]!)}`).join("\n\n");
  const footer = `${L.issued}: ${issued} · ${L.nextReview}: ${nextReview}\n\n${L.signature}`;
  return `# ${title}\n\n${sections}\n\n---\n\n${footer}\n\n${disclaimer}`;
}
