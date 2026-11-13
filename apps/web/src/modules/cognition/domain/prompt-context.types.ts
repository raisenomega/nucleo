// Tipos del contexto que el agente arma para razonar. Puros (domain). Los valores
// reales (snapshot del negocio) se construyen vía RPCs a partir de F3. Rebanada 2:
// solo la forma; aún no se llena ni se invoca.

export interface BusinessSnapshot {
  readonly businessName: string;
  readonly industry?: string;
  readonly region?: string;
  readonly summary: string; // resumen del estado del negocio (ingresos, deudas, etc.)
}

export interface PromptContext {
  readonly snapshot: BusinessSnapshot;
  readonly rules: readonly string[]; // reglas aprendidas (agent_knowledge), F4+
}
