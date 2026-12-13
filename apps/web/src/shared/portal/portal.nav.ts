import { Home, ShoppingCart, User, ClipboardList, Calendar, BookUser, Star, LifeBuoy, ShoppingBag, Repeat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { TranslationKey } from "@shared/i18n";

// Navegación del portal (shell HUB). Rutas con `to`; links externos (catálogo) con `href`.
export type PortalPath = "/portal" | "/portal/profile" | "/portal/orders" | "/portal/invoices" | "/portal/payments" | "/portal/directory" | "/portal/catalog" | "/portal/subscriptions" | "/portal/services" | "/portal/appointments" | "/portal/reviews" | "/portal/support" | "/portal/notifications" | "/portal/settings";
export type PortalNavItem = { key: TranslationKey; icon: LucideIcon; to?: PortalPath; href?: string };

// Footer móvil/tablet: Inicio (izq) + Perfil (centro). El 3er lugar es el botón Menú (lo arma el shell).
export const FOOTER_LINKS: PortalNavItem[] = [
  { key: "navHome", icon: Home, to: "/portal" },
  { key: "navProfile", icon: User, to: "/portal/profile" },
];

// Tiles del modal Menú (patrón "Más" de HUB): el resto de secciones alcanzables.
// Órdenes fusiona facturas en pestañas. Pagos vive aquí. Notificaciones = solo campana del header.
// Catálogo (mismo card de Home) ocupa el 2º lugar; Directorio baja al 8º. Configuración vive en Mi perfil (chip).
export const MENU_TILES: PortalNavItem[] = [
  { key: "navOrders", icon: ShoppingCart, to: "/portal/orders" },
  { key: "pCatalog", icon: ShoppingBag, to: "/portal/catalog" },
  { key: "navSubscriptions", icon: Repeat, to: "/portal/subscriptions" },
  { key: "navServices", icon: ClipboardList, to: "/portal/services" },
  { key: "navAppointments", icon: Calendar, to: "/portal/appointments" },
  { key: "navReviews", icon: Star, to: "/portal/reviews" },
  { key: "navSupport", icon: LifeBuoy, to: "/portal/support" },
  { key: "navDirectory", icon: BookUser, to: "/portal/directory" },
];
