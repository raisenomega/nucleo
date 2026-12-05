import type { NavSub } from "@shared/support/support-nav-types";

// GESTIÓN + SOPORTE. Documentos (/documents, gate documents): 3 vistas (Documentos/Backup/Agentes) + subir +
// filas + adjuntar al correo corporativo (paperclip). Formularios oficiales (/official-forms): catálogo PR/USA
// (crear solo super-admin). Soporte (/support, gate support): consola del equipo que atiende tickets internos
// Y las consultas que los clientes crean desde el portal/website público del tenant (misma tabla support_tickets).
const DOC = "documents", TO = "/documents";
export const GESTION_SUBS: NavSub[] = [
  { key: "newDocument", to: TO, mod: DOC, parent: "documents", hint: "subGesDocNew" },
  { key: "docRow", to: TO, mod: DOC, parent: "documents", hint: "subGesDocRow" },
  { key: "docFilter", to: TO, mod: DOC, parent: "documents", hint: "subGesDocFilter" },
  { key: "docExpiring", to: TO, mod: DOC, parent: "documents", hint: "subGesDocExpiring" },
  { key: "docBackup", to: TO, mod: DOC, parent: "documents", hint: "subGesBackup" },
  { key: "docBackupExport", to: TO, mod: DOC, parent: "documents", hint: "subGesBackupExport" },
  { key: "docBackupDetail", to: TO, mod: DOC, parent: "documents", hint: "subGesBackupDetail" },
  { key: "docAgents", to: TO, mod: DOC, parent: "documents", hint: "subGesAgents" },
  { key: "docAgentsGen", to: TO, mod: DOC, parent: "documents", hint: "subGesAgentsGen" },
  { key: "docAttachEmail", to: TO, mod: DOC, parent: "documents", hint: "subGesAttachEmail" },
  { key: "newForm", to: "/official-forms", mod: DOC, parent: "officialForms", hint: "subGesFormNew" },
  { key: "formCatalog", to: "/official-forms", mod: DOC, parent: "officialForms", hint: "subGesFormCatalog" },
  { key: "supConsole", to: "/support", mod: "support", parent: "support", hint: "subGesSupConsole" },
  { key: "supReply", to: "/support", mod: "support", parent: "support", hint: "subGesSupReply" },
];

export const GESTION_SYNONYMS: Partial<Record<string, string[]>> = {
  newDocument: ["nuevo documento", "subir documento", "cargar archivo", "agregar contrato", "guardar documento"],
  docRow: ["abrir documento", "ver documento", "clic en fila", "descargar documento", "renovar documento"],
  docFilter: ["filtrar documentos", "categoria de documento", "departamento del documento", "tipo de documento"],
  docExpiring: ["documento por vencer", "vencimiento", "aviso de vencimiento", "renovar"],
  docBackup: ["backup", "respaldo", "respaldo de servicios conectados", "quickbooks zoho google", "copia de datos"],
  docBackupExport: ["descargar respaldo", "exportar backup", "bajar mis datos", "export json"],
  docBackupDetail: ["ver registro del respaldo", "json crudo", "dato original", "origen del dato"],
  docAgents: ["documentos de agentes", "pdf de agentes", "informes de agentes", "mesa junta"],
  docAgentsGen: ["como se genera el documento del agente", "descargar pdf del agente", "artefacto metricas informe"],
  docAttachEmail: ["adjuntar documento al correo", "paperclip correo", "enviar documento por email", "clip adjuntar"],
  newForm: ["nuevo formulario oficial", "planilla oficial", "crear formulario gobierno"],
  formCatalog: ["formularios oficiales", "planillas pr usa", "fuente oficial", "rellenable"],
  supConsole: ["soporte", "tickets de soporte", "consultas del website", "clientes preguntan", "bandeja de soporte"],
  supReply: ["responder ticket", "asignar ticket", "tomar ticket", "cambiar estado del ticket", "comentar soporte"],
};
