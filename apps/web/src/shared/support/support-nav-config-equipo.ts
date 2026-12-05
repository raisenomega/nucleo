import type { NavSub } from "@shared/support/support-nav-types";

// CONFIGURACIÓN · Equipo + Categorías + Seguridad (/settings, gate settings). Equipo (AdminTeamTab, solo CEO):
// invitar, roles, reset de PIN financiero, invitaciones pendientes, lista del equipo. Categorías
// (AdminCategoriesTab): catálogos maestros. Seguridad (MfaEnrollment): 2FA de la propia cuenta.
const TO = "/settings", MOD = "settings";
export const CFG_EQUIPO_SUBS: NavSub[] = [
  { key: "inviteEmployee", to: TO, mod: MOD, parent: "team", hint: "subCfgInvite" },
  { key: "cfgRoles", to: TO, mod: MOD, parent: "team", hint: "subCfgRoles" },
  { key: "cfgPinReset", to: TO, mod: MOD, parent: "team", hint: "subCfgPinReset" },
  { key: "pendingInvites", to: TO, mod: MOD, parent: "team", hint: "subCfgPending" },
  { key: "cfgTeamList", to: TO, mod: MOD, parent: "team", hint: "subCfgTeamList" },
  { key: "categories", to: TO, mod: MOD, parent: "categories", hint: "subCfgCategories" },
  { key: "newCategory", to: TO, mod: MOD, parent: "categories", hint: "subCfgNewCategory" },
  { key: "cfgCatManage", to: TO, mod: MOD, parent: "categories", hint: "subCfgCatManage" },
  { key: "mfaActivate", to: TO, mod: MOD, parent: "mfaTitle", hint: "subCfgMfaOn" },
  { key: "mfaDisable", to: TO, mod: MOD, parent: "mfaTitle", hint: "subCfgMfaOff" },
];

export const CFG_EQUIPO_SYNONYMS: Partial<Record<string, string[]>> = {
  inviteEmployee: ["invitar empleado", "agregar usuario", "dar acceso a alguien", "nuevo miembro del equipo"],
  cfgRoles: ["roles", "ceo coo operaciones servicio", "permisos por rol", "que puede ver cada rol"],
  cfgPinReset: ["reset de pin", "olvide mi pin", "restablecer pin financiero", "aprobar reset de pin"],
  pendingInvites: ["invitaciones pendientes", "cancelar invitacion", "invitacion sin aceptar"],
  cfgTeamList: ["lista del equipo", "cambiar rol", "aprobar empleado", "desactivar empleado", "ficha del empleado"],
  categories: ["categorias", "catalogos", "categorias de ingresos gastos", "metodos de pago canales"],
  newCategory: ["nueva categoria", "crear categoria", "clase de gasto", "agregar metodo de pago"],
  cfgCatManage: ["editar categoria", "desactivar categoria", "eliminar categoria", "categoria en uso"],
  mfaActivate: ["activar 2fa", "activar mfa", "doble factor", "autenticador", "codigo de 6 digitos"],
  mfaDisable: ["desactivar 2fa", "quitar mfa", "apagar doble factor"],
};
