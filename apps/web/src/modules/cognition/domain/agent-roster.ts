// Roster honesto de los agentes de NÚCLEO. Datos puros (sin IA, sin DB) para la
// página /agentes. Fuente: docs-nucleo/AGENTES-NUCLEO-FUENTE-VERDAD.md (2026-11-12).

export type AgentStatus = "vivo" | "no_construido";
export type AgentKind = "ia" | "determinista";
export type AgentAudience = "tenant" | "superadmin"; // panel de negocio vs superadmin

export interface AgentCard {
  readonly key: string;
  readonly name: string;
  readonly scope: string;
  readonly role: string; // encabezado honesto: qué hace de verdad
  readonly status: AgentStatus;
  readonly kind: AgentKind;
  readonly audience: AgentAudience;
  readonly abilities: readonly string[];
}

export const AGENT_ROSTER: readonly AgentCard[] = [
  {
    key: "contable", name: "Agente Contable", scope: "Contabilidad / fiscal",
    role: "Registra, concilia y avisa vencimientos con reglas fiscales de PR, México y Colombia.",
    status: "no_construido", kind: "ia", audience: "tenant",
    abilities: ["Registrar ingresos y gastos", "Conciliar el mes", "Avisar antes de cada vencimiento", "Reglas fiscales PR / MX / CO"],
  },
  {
    key: "asistente", name: "Asistente de Negocio", scope: "Operación general",
    role: "Responde sobre tu negocio y registra operaciones; confirma antes de actuar.",
    status: "no_construido", kind: "ia", audience: "tenant",
    abilities: ["Responder «¿cuánto vendí esta semana?»", "Resumir el estado del negocio", "Registrar con confirmación", "Consultar CRM, rutas y nómina"],
  },
  {
    key: "seguridad_ops", name: "Agente de Seguridad/Ops", scope: "Superadmin / seguridad",
    role: "La voz de GUARDIAN, SENTINEL y HERMES: los explica por chat y acciona con tu confirmación.",
    status: "no_construido", kind: "ia", audience: "superadmin",
    abilities: ["Resumir intentos de intrusión", "Explicar el score de seguridad", "Accionar watchlist y escaneos con confirmación"],
  },
  {
    key: "guardian", name: "GUARDIAN", scope: "Autenticación / login",
    role: "Vigila el acceso: logins, fuerza bruta, dispositivos e IPs. Determinista, trabaja 24/7.",
    status: "vivo", kind: "determinista", audience: "superadmin",
    abilities: ["Registrar login OK / fallido / logout", "Detectar fuerza bruta y credential-stuffing", "Marcar dispositivo o IP nuevo", "Watchlist de IPs que pre-bloquea"],
  },
  {
    key: "sentinel", name: "SENTINEL", scope: "Integridad de plataforma",
    role: "Audita la integridad del sistema cada día y calcula el score de seguridad. Determinista, 24/7.",
    status: "vivo", kind: "determinista", audience: "superadmin",
    abilities: ["Auditar RLS por tenant", "Verificar que el GL cuadra (Dr = Cr)", "Detectar filas huérfanas", "Score de seguridad + resumen diario"],
  },
  {
    key: "hermes", name: "HERMES", scope: "Drift de esquema / mensajería",
    role: "Toma snapshots del sistema, detecta cambios inesperados y avisa por email. Determinista, 24/7.",
    status: "vivo", kind: "determinista", audience: "superadmin",
    abilities: ["Snapshots de esquema y conteos", "Detectar drift (cambios inesperados)", "Email a superadmins", "Registrar eventos MFA"],
  },
];
