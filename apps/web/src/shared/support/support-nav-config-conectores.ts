import type { NavSub } from "@shared/support/support-nav-types";

// CONFIGURACIÓN · Conectores (/settings, pestaña Conectores, gate settings = solo CEO). Catálogo de servicios
// (OAuth modo plataforma + BYOK). QuickBooks/Zoho/Google: conectar → sincronizar (respaldo + reparto a
// departamentos + procedencia + al Libro Mayor). Correo corp (IMAP), Stripe/IA (BYOK), Migración CSV+IA.
const TO = "/settings", MOD = "settings", P = "cfgConnectors" as const;
export const CFG_CONECTORES_SUBS: NavSub[] = [
  { key: "cfgConnectors", to: TO, mod: MOD, parent: P, hint: "subCfgConnectors" },
  { key: "cfgConnSoon", to: TO, mod: MOD, parent: P, hint: "subCfgConnSoon" },
  { key: "cfgQuickbooks", to: TO, mod: MOD, parent: P, hint: "subCfgQuickbooks" },
  { key: "cfgQbSync", to: TO, mod: MOD, parent: P, hint: "subCfgQbSync" },
  { key: "cfgZoho", to: TO, mod: MOD, parent: P, hint: "subCfgZoho" },
  { key: "cfgGoogle", to: TO, mod: MOD, parent: P, hint: "subCfgGoogle" },
  { key: "cfgCorpEmail", to: TO, mod: MOD, parent: P, hint: "subCfgCorpEmail" },
  { key: "cfgByok", to: TO, mod: MOD, parent: P, hint: "subCfgByok" },
  { key: "cfgMigration", to: TO, mod: MOD, parent: P, hint: "subCfgMigration" },
  { key: "cfgConnPurge", to: TO, mod: MOD, parent: P, hint: "subCfgConnPurge" },
  { key: "cfgConnBackup", to: TO, mod: MOD, parent: P, hint: "subCfgConnBackup" },
  { key: "cfgPlatformKeys", to: TO, mod: MOD, parent: P, hint: "subCfgPlatformKeys" },
];

export const CFG_CONECTORES_SYNONYMS: Partial<Record<string, string[]>> = {
  cfgConnectors: ["conectores", "integraciones", "conectar un servicio", "sincronizar mi contabilidad"],
  cfgConnSoon: ["proximamente", "shopify square belvo plaid", "cuando llega", "conectores que vienen"],
  cfgQuickbooks: ["quickbooks", "conectar quickbooks", "qbo", "mi contabilidad de quickbooks"],
  cfgQbSync: ["sincronizar quickbooks", "bajar datos de quickbooks", "importar de qb", "reparto a departamentos", "cobros al libro mayor"],
  cfgZoho: ["zoho", "zoho books crm", "conectar zoho", "importar de zoho"],
  cfgGoogle: ["google workspace", "conectar google", "calendar contactos drive sheets", "eventos a la agenda"],
  cfgCorpEmail: ["correo corporativo", "conectar mi correo", "buzon del dominio", "imap smtp", "email de la empresa"],
  cfgByok: ["stripe", "llave de stripe", "api key de claude", "activar agentes ia", "byok", "mis propias llaves"],
  cfgMigration: ["migracion csv", "importar lista de clientes", "subir csv al crm", "migrar contactos con ia"],
  cfgConnPurge: ["desconectar", "borrar datos importados", "revocar acceso", "quitar conector", "eliminar respaldo"],
  cfgConnBackup: ["respaldo del conector", "backup de datos importados", "badge de origen", "procedencia", "de donde viene el dato"],
  cfgPlatformKeys: ["llaves de plataforma", "superadmin conectores", "vault", "app de intuit", "client id secret"],
};
