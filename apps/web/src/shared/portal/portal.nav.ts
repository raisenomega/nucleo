import { Home, ShoppingCart, User, ClipboardList, Calendar, FileText, CreditCard, Star, LifeBuoy, Bell, Settings, Send } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { TranslationKey } from "@shared/i18n";

// Navegación del portal (shell HUB). Rutas con `to`; links externos (catálogo) con `href`.
export type PortalPath = "/portal" | "/portal/profile" | "/portal/orders" | "/portal/invoices" | "/portal/payments" | "/portal/services" | "/portal/appointments" | "/portal/reviews" | "/portal/support" | "/portal/notifications" | "/portal/settings";
export type PortalNavItem = { key: TranslationKey; icon: LucideIcon; to?: PortalPath; href?: string };

// Footer móvil/tablet (3 accesos directos). El 4º lugar es el botón Menú (lo arma el shell).
export const FOOTER_LINKS: PortalNavItem[] = [
  { key: "navHome", icon: Home, to: "/portal" },
  { key: "navOrders", icon: ShoppingCart, to: "/portal/orders" },
  { key: "navProfile", icon: User, to: "/portal/profile" },
];

// Tiles del modal Menú (patrón "Más" de HUB): el resto de secciones alcanzables.
// Se consolidarán hacia las 6 finales a medida que R2/R3/R6 fusionen facturas/pagos/citas/ajustes.
export const MENU_TILES: PortalNavItem[] = [
  { key: "navServices", icon: ClipboardList, to: "/portal/services" },
  { key: "navAppointments", icon: Calendar, to: "/portal/appointments" },
  { key: "navInvoices", icon: FileText, to: "/portal/invoices" },
  { key: "navPayments", icon: CreditCard, to: "/portal/payments" },
  { key: "navReviews", icon: Star, to: "/portal/reviews" },
  { key: "navSupport", icon: LifeBuoy, to: "/portal/support" },
  { key: "navNotifications", icon: Bell, to: "/portal/notifications" },
  { key: "navSettings", icon: Settings, to: "/portal/settings" },
  { key: "navRequest", icon: Send, href: "/catalog" },
];
