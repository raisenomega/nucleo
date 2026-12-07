// Menú del sidebar de /planes: NO es navegación de funciones de la app. Es la CUENTA Y FACTURACIÓN del
// responsable (quien paga núcleo) y todo lo que núcleo le cobra al tenant. "planes" es la vista por
// defecto (el pricing). El resto son secciones del responsable (esqueleto por ahora; sin Stripe ni BD).
export type PlanesGroup = "facturacion" | "cuenta" | "avisos" | "suscripcion";

export type PlanesSectionKey =
  | "planes" | "plan" | "pago" | "facturacion" | "recibos" | "estado"
  | "fiscales" | "consumo" | "contacto" | "cuenta" | "idioma" | "password"
  | "mfa" | "sesiones" | "avisos" | "cancelar" | "exportar";

export type PlanesMenuItem = { key: PlanesSectionKey; es: string; en: string; group: PlanesGroup };

export const PLANES_GROUPS: { key: PlanesGroup; es: string; en: string }[] = [
  { key: "facturacion", es: "Facturación y plan", en: "Billing & plan" },
  { key: "cuenta", es: "Cuenta del responsable", en: "Account" },
  { key: "avisos", es: "Avisos", en: "Notifications" },
  { key: "suscripcion", es: "Suscripción", en: "Subscription" },
];

export const PLANES_MENU: PlanesMenuItem[] = [
  { key: "plan", es: "Plan actual", en: "Current plan", group: "facturacion" },
  { key: "pago", es: "Método de pago", en: "Payment method", group: "facturacion" },
  { key: "facturacion", es: "Facturación", en: "Billing", group: "facturacion" },
  { key: "recibos", es: "Recibos", en: "Receipts", group: "facturacion" },
  { key: "estado", es: "Estado de la suscripción", en: "Subscription status", group: "facturacion" },
  { key: "fiscales", es: "Datos fiscales", en: "Tax details", group: "facturacion" },
  { key: "consumo", es: "Consumo y límites", en: "Usage & limits", group: "facturacion" },
  { key: "contacto", es: "Contacto de facturación", en: "Billing contact", group: "facturacion" },
  { key: "cuenta", es: "Tu cuenta", en: "Your account", group: "cuenta" },
  { key: "idioma", es: "Idioma", en: "Language", group: "cuenta" },
  { key: "password", es: "Mi contraseña", en: "My password", group: "cuenta" },
  { key: "mfa", es: "Verificación en dos pasos", en: "Two-step verification", group: "cuenta" },
  { key: "sesiones", es: "Sesiones activas", en: "Active sessions", group: "cuenta" },
  { key: "avisos", es: "Avisos (celular, WhatsApp, SMS)", en: "Alerts (mobile, WhatsApp, SMS)", group: "avisos" },
  { key: "cancelar", es: "Cancelar o pausar", en: "Cancel or pause", group: "suscripcion" },
  { key: "exportar", es: "Exportar / eliminar mis datos", en: "Export / delete my data", group: "suscripcion" },
];
