import type { NavSub } from "@shared/support/support-nav-types";

// CONFIGURACIÓN · Plantillas/Marca + Temas + Bitácora (/settings, gate settings = solo CEO). AdminBrandTab
// (identidad+colores+plantillas PDF, marca por tenant — núcleo white-label) · AdminThemesTab (apariencia de
// la plataforma para el equipo: logo/favicon, 9 colores, modo) · AccountingAuditTab (bitácora contable).
const TO = "/settings", MOD = "settings";
export const CFG_MARCA_SUBS: NavSub[] = [
  { key: "cfgBrandIdentity", to: TO, mod: MOD, parent: "templatesTab", hint: "subCfgBrandIdentity" },
  { key: "cfgBrandColors", to: TO, mod: MOD, parent: "templatesTab", hint: "subCfgBrandColors" },
  { key: "cfgTemplates", to: TO, mod: MOD, parent: "templatesTab", hint: "subCfgTemplates" },
  { key: "themesTab", to: TO, mod: MOD, parent: "themesTab", hint: "subCfgThemes" },
  { key: "cfgThemeIdentity", to: TO, mod: MOD, parent: "themesTab", hint: "subCfgThemeIdentity" },
  { key: "cfgThemeColors", to: TO, mod: MOD, parent: "themesTab", hint: "subCfgThemeColors" },
  { key: "cfgThemeMode", to: TO, mod: MOD, parent: "themesTab", hint: "subCfgThemeMode" },
  { key: "cfgBitacora", to: TO, mod: MOD, parent: "cfgBitacora", hint: "subCfgBitacora" },
];

export const CFG_MARCA_SYNONYMS: Partial<Record<string, string[]>> = {
  cfgBrandIdentity: ["identidad de la empresa", "logo en facturas", "nombre legal en documentos", "marca en pdf", "datos en factura"],
  cfgBrandColors: ["colores de marca", "color primario de la empresa", "color de acento", "encabezado del pdf"],
  cfgTemplates: ["plantillas pdf", "plantilla de factura", "plantilla de cotizacion", "estilos de documento"],
  themesTab: ["temas", "apariencia de la plataforma", "personalizar la app", "como se ve el sistema"],
  cfgThemeIdentity: ["nombre corto", "logo de la app", "favicon", "nombre en el sidebar"],
  cfgThemeColors: ["colores del tema", "color del sidebar", "colores de la plataforma", "restaurar colores", "modo claro oscuro colores"],
  cfgThemeMode: ["modo claro", "modo oscuro", "modo automatico", "tema del sistema", "dark mode"],
  cfgBitacora: ["bitacora", "log de auditoria", "quien entro a contabilidad", "registro de accesos", "trazabilidad"],
};
