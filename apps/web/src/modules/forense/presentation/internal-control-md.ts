import { COSO_COMPONENTS, CONTROL_CYCLES, type IcThresholds } from "@forense/domain/internal-control";
import { POLICY_STATEMENT, MIN_CONTROLS, REMEDIATION, ANNUAL_REVIEW } from "@forense/domain/internal-control-text";

const H = {
  es: { policy: "1. Declaración de política", coso: "2. Componentes COSO 2013", cycles: "3. Controles por ciclo", min: "4. Definiciones mínimas de control", rem: "5. Remediación", annual: "6. Revisión anual" },
  en: { policy: "1. Policy statement", coso: "2. COSO 2013 components", cycles: "3. Controls by cycle", min: "4. Minimum control definitions", rem: "5. Remediation", annual: "6. Annual review" },
};

// Política de Control Interno en markdown (render + PDF). Los thresholds del tenant se sustituyen en los
// controles mínimos; el resto es el texto canónico COSO bilingüe. Pie con disclaimer.
export function internalControlMd(title: string, locale: string, t: IcThresholds, disclaimer: string): string {
  const en = locale === "en"; const h = en ? H.en : H.es;
  const money = (n: number) => `$${n.toLocaleString(en ? "en-US" : "es-PR")}`;
  const list = (arr: { es: string; en: string }[]) => arr.map((x) => `- ${en ? x.en : x.es}`).join("\n");
  const coso = COSO_COMPONENTS.map((c) => `- ${en ? c.en : c.es}`).join("\n");
  const cycles = CONTROL_CYCLES.map((c) => `### ${en ? c.en : c.es}\n\n${en ? c.controlsEn : c.controlsEs}`).join("\n\n");
  const min = MIN_CONTROLS.map((x) => `- ${(en ? x.en : x.es).replace("{dual}", money(t.dualAuth)).replace("{petty}", money(t.pettyCash))}`).join("\n");
  return `# ${title}\n\n## ${h.policy}\n\n${en ? POLICY_STATEMENT.en : POLICY_STATEMENT.es}\n\n`
    + `## ${h.coso}\n\n${coso}\n\n## ${h.cycles}\n\n${cycles}\n\n`
    + `## ${h.min}\n\n${min}\n\n## ${h.rem}\n\n${list(REMEDIATION)}\n\n## ${h.annual}\n\n${list(ANNUAL_REVIEW)}\n\n---\n\n${disclaimer}`;
}
