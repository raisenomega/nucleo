// Menú de /planes reducido a lo ESENCIAL (25%): solo cobrar + mantener informado al tenant de su
// actividad financiera por la suscripción/uso de la plataforma. Cuenta/preferencias (idioma, contraseña,
// 2FA, sesiones, avisos…) NO van aquí: viven en /settings. "planes" = vista por defecto (el pricing).
export type PlanesSectionKey = "planes" | "suscripcion" | "pago" | "facturacion";

export type PlanesMenuItem = { key: PlanesSectionKey; es: string; en: string };

export const PLANES_MENU: PlanesMenuItem[] = [
  { key: "suscripcion", es: "Mi suscripción", en: "My subscription" },
  { key: "pago", es: "Método de pago", en: "Payment method" },
  { key: "facturacion", es: "Facturación y recibos", en: "Billing & receipts" },
];
