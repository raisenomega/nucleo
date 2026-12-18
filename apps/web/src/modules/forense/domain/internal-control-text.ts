import type { IcLine } from "@forense/domain/internal-control";

// FF-11e.2 · Texto canónico de la política de Control Interno (bilingüe). Los {dual}/{petty} se sustituyen con
// los thresholds del tenant en el builder de markdown. Contenido fijo del documento, no es chrome de UI.
export const POLICY_STATEMENT: IcLine = {
  es: "La empresa adopta un sistema de control interno basado en el marco COSO 2013, apropiado a su tamaño y complejidad operativa. Esta política define los controles mínimos que la gerencia se compromete a mantener y revisar.",
  en: "The company adopts an internal control system based on the COSO 2013 framework, appropriate to its size and operating complexity. This policy defines the minimum controls management commits to maintain and review.",
};

export const MIN_CONTROLS: IcLine[] = [
  { es: "Autorización dual para todo pago mayor a {dual}.", en: "Dual authorization for any payment above {dual}." },
  { es: "Caja chica limitada a {petty}; reposición con comprobantes.", en: "Petty cash capped at {petty}; replenished against receipts." },
  { es: "Segregación entre custodia de activos y su registro contable.", en: "Segregation between asset custody and its accounting record." },
  { es: "Reconciliación bancaria mensual por alguien independiente de quien registra.", en: "Monthly bank reconciliation by someone independent of who records." },
  { es: "Revisión mensual de los estados por la gerencia.", en: "Monthly review of the statements by management." },
  { es: "Respaldo diario de los sistemas, verificado periódicamente.", en: "Daily backup of systems, periodically verified." },
];

export const REMEDIATION: IcLine[] = [
  { es: "Al detectar una falla de control se documenta el incidente (qué, cuándo, impacto).", en: "When a control breakdown is detected, the incident is documented (what, when, impact)." },
  { es: "Se escala a la gerencia según la severidad y se define un responsable.", en: "It is escalated to management by severity and an owner is assigned." },
  { es: "Se aplica la acción correctiva y se verifica que el control vuelva a operar.", en: "The corrective action is applied and the control is verified back in operation." },
  { es: "Se registra la lección aprendida para prevenir recurrencia.", en: "The lesson learned is logged to prevent recurrence." },
];

export const ANNUAL_REVIEW: IcLine[] = [
  { es: "Walkthrough de cada ciclo con el responsable del proceso.", en: "Walkthrough of each cycle with the process owner." },
  { es: "Prueba de los controles clave sobre una muestra del período.", en: "Testing of key controls over a sample of the period." },
  { es: "Actualización de esta documentación y de los thresholds.", en: "Update of this documentation and of the thresholds." },
];
