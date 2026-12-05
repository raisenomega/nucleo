import type { NavSub } from "@shared/support/support-nav-types";

// Sección RRHH (11 páginas). Reclutamiento (/recruitment): puesto, vacante, publicar. Onboarding (/onboarding):
// iniciar, plantilla. Equipo (/settings-team): invitar. Asistencia (/attendance): entrada, salida, config.
// Permisos (/leave): solicitar, balance, calendario. Nómina (/payroll): registrar pago, externos, reporte.
// Evaluaciones (/evaluations): nueva, feedback, ciclos. Capacitación (/training): curso, asignar, biblioteca.
// Observaciones (/observations): nueva. Soporte interno (/support): nuevo ticket. Notificaciones (/notifications).
export const RRHH_SUBS: NavSub[] = [
  { key: "createPosition", to: "/recruitment", mod: "settings", parent: "recruitment", hint: "subHrRecPosition" },
  { key: "createOpening", to: "/recruitment", mod: "settings", parent: "recruitment", hint: "subHrRecOpening" },
  { key: "publishOpening", to: "/recruitment", mod: "settings", parent: "recruitment", hint: "subHrRecPublish" },
  { key: "startOnboarding", to: "/onboarding", parent: "onboarding", hint: "subHrOnbStart" },
  { key: "createTemplate", to: "/onboarding", parent: "onboarding", hint: "subHrOnbTemplate" },
  { key: "inviteEmployee", to: "/settings-team", mod: "settings", parent: "team", hint: "subHrTeamInvite" },
  { key: "markEntry", to: "/attendance", parent: "attendance", hint: "subHrAttIn" },
  { key: "markExit", to: "/attendance", parent: "attendance", hint: "subHrAttOut" },
  { key: "attendanceConfig", to: "/attendance", parent: "attendance", hint: "subHrAttConfig" },
  { key: "requestLeave", to: "/leave", parent: "leave", hint: "subHrLeaveRequest" },
  { key: "leaveBalance", to: "/leave", parent: "leave", hint: "subHrLeaveBalance" },
  { key: "teamCalendar", to: "/leave", parent: "leave", hint: "subHrLeaveCalendar" },
  { key: "newPayroll", to: "/payroll", mod: "payroll", parent: "payroll", hint: "subHrPayNew" },
  { key: "externalWorkers", to: "/payroll", mod: "payroll", parent: "payroll", hint: "subHrPayWorkers" },
  { key: "generateReport", to: "/payroll", mod: "payroll", parent: "payroll", hint: "subHrPayReport" },
  { key: "newEvaluation", to: "/evaluations", mod: "evaluations", parent: "evaluations", hint: "subHrEvalNew" },
  { key: "newFeedback", to: "/evaluations", mod: "evaluations", parent: "evaluations", hint: "subHrEvalFeedback" },
  { key: "evalCycles", to: "/evaluations", mod: "evaluations", parent: "evaluations", hint: "subHrEvalCycles" },
  { key: "newCourse", to: "/training", mod: "training", parent: "training", hint: "subHrTrainCourse" },
  { key: "assignCourse", to: "/training", mod: "training", parent: "training", hint: "subHrTrainAssign" },
  { key: "library", to: "/training", mod: "training", parent: "training", hint: "subHrTrainLibrary" },
  { key: "newObservation", to: "/observations", mod: "observations", parent: "observations", hint: "subHrObsNew" },
  { key: "newTicket", to: "/support", mod: "support", parent: "support", hint: "subHrSupNew" },
  { key: "markAllRead", to: "/notifications", parent: "notifications", hint: "subHrNotifRead" },
];

export const RRHH_SYNONYMS: Partial<Record<string, string[]>> = {
  createPosition: ["crear puesto", "nuevo cargo", "definir puesto"], createOpening: ["nueva vacante", "crear vacante", "abrir vacante"],
  publishOpening: ["publicar vacante", "publicar oferta", "activar vacante"], startOnboarding: ["iniciar onboarding", "dar de alta empleado", "arranque de empleado"],
  inviteEmployee: ["invitar empleado", "agregar usuario", "invitar al equipo", "nuevo miembro"], markEntry: ["marcar entrada", "fichar entrada", "clock in", "registrar entrada"],
  markExit: ["marcar salida", "fichar salida", "clock out", "registrar salida"], requestLeave: ["solicitar permiso", "pedir vacaciones", "solicitar ausencia", "licencia"],
  newPayroll: ["registrar nomina", "pagar sueldo", "nuevo pago de nomina", "correr nomina"], externalWorkers: ["trabajadores externos", "pago a externos", "freelance"],
  newEvaluation: ["nueva evaluacion", "evaluar empleado", "evaluacion de desempeno"], newCourse: ["nuevo curso", "crear curso", "capacitacion nueva"],
  assignCourse: ["asignar curso", "asignar capacitacion"], newObservation: ["nueva observacion", "registrar observacion", "memo de empleado"],
  newTicket: ["nuevo ticket interno", "abrir ticket", "soporte interno"], markAllRead: ["marcar todas leidas", "notificaciones leidas", "limpiar notificaciones"],
};
