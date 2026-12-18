// FF-11e.2 · Documento #4: marco COSO 2013 + controles por ciclo como dato canónico del documento (bilingüe),
// + sugerencia pura de thresholds en $ a partir del tamaño del tenant (ingresos anuales). El dueño ajusta.
export type IcLine = { es: string; en: string };
export type IcCycle = { es: string; en: string; controlsEs: string; controlsEn: string };
export type IcThresholds = { dualAuth: number; pettyCash: number };

export const COSO_COMPONENTS: IcLine[] = [
  { es: "Ambiente de control — tono ético de la gerencia, estructura de roles y responsabilidades.", en: "Control environment — management's ethical tone, structure of roles and responsibilities." },
  { es: "Evaluación de riesgos — identificación y análisis de riesgos que amenazan los objetivos del negocio.", en: "Risk assessment — identifying and analyzing risks to the business's objectives." },
  { es: "Actividades de control — políticas y procedimientos que mitigan los riesgos identificados.", en: "Control activities — policies and procedures that mitigate the identified risks." },
  { es: "Información y comunicación — datos confiables y oportunos fluyendo a quien toma decisiones.", en: "Information and communication — reliable, timely data flowing to decision-makers." },
  { es: "Monitoreo — evaluación continua del funcionamiento de los controles y su remediación.", en: "Monitoring — ongoing evaluation of how controls operate and their remediation." },
];

export const CONTROL_CYCLES: IcCycle[] = [
  { es: "Ciclo de ingresos (orden → facturación → cobro)", en: "Revenue cycle (order → invoicing → collection)", controlsEs: "Toda venta se respalda con orden o cotización; la facturación la emite quien no custodia la cobranza; conciliación mensual de cuentas por cobrar.", controlsEn: "Every sale is backed by an order or quote; invoicing is issued by someone who does not hold collections; monthly reconciliation of accounts receivable." },
  { es: "Ciclo de gastos (requisición → compra → pago)", en: "Expense cycle (requisition → purchase → payment)", controlsEs: "Toda compra se autoriza antes de comprometerse; quien autoriza no registra ni paga; la recepción de bienes se verifica contra la orden.", controlsEn: "Every purchase is authorized before being committed; the authorizer neither records nor pays; goods receipt is verified against the order." },
  { es: "Ciclo de nómina (contratación → tiempo → pago)", en: "Payroll cycle (hiring → time → payment)", controlsEs: "La contratación la aprueba la gerencia; el cálculo de nómina lo revisa alguien distinto de quien la paga; cambios de tarifa documentados.", controlsEn: "Hiring is approved by management; payroll computation is reviewed by someone other than who pays it; rate changes are documented." },
  { es: "Ciclo de inventarios (recepción → custodia → despacho)", en: "Inventory cycle (receipt → custody → dispatch)", controlsEs: "Custodia física separada del registro contable; conteos físicos periódicos; mermas y ajustes aprobados y documentados.", controlsEn: "Physical custody separated from accounting records; periodic physical counts; shrinkage and adjustments approved and documented." },
  { es: "Ciclo de tesorería (depósitos → pagos → conciliaciones)", en: "Treasury cycle (deposits → payments → reconciliations)", controlsEs: "Depósitos íntegros y oportunos; reconciliación bancaria independiente de quien registra; firmas autorizadas sobre los pagos.", controlsEn: "Deposits intact and timely; bank reconciliation independent of who records; authorized signatures over payments." },
];

// Valores estándar sugeridos por tamaño (ingresos anuales); el dueño los ajusta. 0 ingresos → nivel más conservador.
export function suggestThresholds(annualRevenue: number): IcThresholds {
  if (annualRevenue >= 2_000_000) return { dualAuth: 10_000, pettyCash: 2_000 };
  if (annualRevenue >= 500_000) return { dualAuth: 5_000, pettyCash: 1_000 };
  if (annualRevenue >= 100_000) return { dualAuth: 2_500, pettyCash: 500 };
  return { dualAuth: 1_000, pettyCash: 250 };
}
