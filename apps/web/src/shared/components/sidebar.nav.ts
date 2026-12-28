import {
  Route as RouteIcon, Package, Calendar, Truck, DollarSign, CreditCard, Users,
  AlertCircle, Scale, Repeat, HandCoins, RefreshCw, BarChart3, UserPlus, Megaphone, ShoppingCart, FileText,
  ShoppingBag, FileCheck, ClipboardCheck, NotebookPen, GraduationCap, Bell,
  Cog, Wallet, Store, Briefcase, Palette, SlidersHorizontal, Tags, Wrench, Boxes, Quote, HelpCircle, FileInput, Layers, Ticket, MapPin, Gem, Share2, Globe, Mail, LayoutTemplate,
  BookOpen, BookMarked, ScrollText, TrendingUp, Lock, Receipt, Banknote, Clock, CalendarOff, ClipboardList, Sparkles, ShieldCheck, BookUser,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { TranslationKey } from "@shared/i18n";

// Solo las rutas ya construidas llevan `to`; el resto se renderiza deshabilitado.
// Solo rutas con archivo real (TanStack <Link to> valida contra rutas generadas). Las rutas landing
// futuras (products/services/packages/faqs/…) se agregan acá cuando exista su archivo (Sesión 3.b+).
type EnabledPath = "/dashboard" | "/routes" | "/income" | "/expenses" | "/extraordinary" | "/payroll" | "/inventory" | "/inventory/suppliers" | "/inventory/purchase-orders" | "/inventory/counts" | "/leads" | "/marketing" | "/reconciliation" | "/recurring" | "/accounts-receivable" | "/billing" | "/quotes" | "/sales-orders" | "/delivery-notes" | "/reports" | "/accounting/chart" | "/accounting/journal" | "/accounting/income-statement" | "/accounting/balance-sheet" | "/accounting/period-close" | "/accounting/payables" | "/accounting/cash-flow" | "/evaluations" | "/observations" | "/training" | "/support" | "/recruitment" | "/onboarding" | "/attendance" | "/leave" | "/documents" | "/official-forms" | "/settings" | "/settings-team" | "/settings/agenda" | "/agenda" | "/orders" | "/assets" | "/gps" | "/my-route" | "/employee-portal" | "/notifications" | "/customers" | "/redes" | "/redes/google" | "/agentes" | "/agent-backlog" | "/agent-quality" | "/agent-report" | "/ai-ledger" | "/centro-ayuda" | "/planes" | "/company-values" | "/forense" | "/directorio"
  | "/tenants" | "/platform/analytics" | "/platform/ingresos" | "/security" | "/web/campanas" | "/web/leads" | "/web/secciones" | "/web/hero" | "/web/features" | "/web/proceso" | "/web/precios" | "/web/testimonios" | "/web/soluciones" | "/web/faq" | "/web/footer" | "/web/legales" | "/web/reservas" | "/web/disponibilidad"
  | "/settings/landing/style" | "/settings/landing/about" | "/settings/landing/config" | "/settings/landing/categories" | "/settings/landing/products" | "/settings/landing/services" | "/settings/landing/packages" | "/settings/landing/testimonials" | "/settings/landing/faqs" | "/settings/landing/order-forms" | "/settings/landing/service-pages" | "/settings/landing/coupons" | "/settings/landing/payment-methods" | "/settings/landing/ofertas" | "/settings/landing/legal" | "/settings/landing/analytics" | "/campanas";
// mod = clave de módulo para el gate (can(mod,"view")). Items sin mod = "próximamente" (solo roadmap coo/ceo).
export type NavItem = { key: TranslationKey; icon: LucideIcon; to?: EnabledPath; mod?: string };
export type NavSection = { title: TranslationKey; icon: LucideIcon; items: NavItem[] };
export const FULFILLMENT_NAV: NavItem[] = [{ key: "salesOrders", icon: ShoppingCart, to: "/sales-orders", mod: "sales" }, { key: "deliveryNotes", icon: Truck, to: "/delivery-notes", mod: "sales" }]; // salesCrm si fulfillment
// Items fijos arriba (fuera de grupos colapsables), gated por su módulo. Órdenes Web lleva badge de órdenes sin ver.
export const PINNED_ITEMS: NavItem[] = [
  { key: "navClientes", icon: Users, to: "/customers", mod: "customers" }, { key: "support", icon: Globe, to: "/support", mod: "support" },
  { key: "navForense", icon: ShieldCheck, to: "/forense", mod: "forense" }, { key: "companyValues", icon: Gem, to: "/company-values" }, { key: "navDirectory", icon: BookUser, to: "/directorio" }]; // companyValues+navDirectory sin mod → visibles a todos (Directorio = universal, DIR-2).
// NOTA 2026-12-07: "Mi ruta" (/my-route, mod routes) y "Mi portal" (/employee-portal) salieron del sidebar a propósito; sus rutas/páginas SIGUEN VIVAS (reactivar luego re-añadiendo sus NavItem con iconos Navigation/Briefcase).

export const SECTIONS: NavSection[] = [
  { title: "salesCrm", icon: Store, items: [
    { key: "leads", icon: UserPlus, to: "/leads", mod: "leads" }, { key: "marketing", icon: Megaphone, to: "/marketing", mod: "marketing" },
    { key: "quotes", icon: FileText, to: "/quotes", mod: "quotes" }, { key: "billing", icon: RefreshCw, to: "/billing", mod: "billing" }, { key: "navOrdersWeb", icon: ShoppingBag, to: "/orders", mod: "orders" },
  ] },
  { title: "operations", icon: Cog, items: [
    { key: "routes", icon: RouteIcon, to: "/routes", mod: "routes" },
    { key: "agenda", icon: Calendar, to: "/agenda", mod: "settings" }, { key: "assets", icon: Truck, to: "/assets", mod: "assets" }, { key: "gps", icon: MapPin, to: "/gps", mod: "assets" },
  ] },
  { title: "inventory", icon: Package, items: [
    { key: "inventoryItems", icon: Boxes, to: "/inventory", mod: "inventory" },
    { key: "suppliers", icon: Store, to: "/inventory/suppliers", mod: "inventory" },
    { key: "purchaseOrders", icon: ShoppingCart, to: "/inventory/purchase-orders", mod: "inventory" }, { key: "cyclicCount", icon: ClipboardCheck, to: "/inventory/counts", mod: "inventory" },
  ] },
  { title: "finance", icon: Wallet, items: [
    { key: "income", icon: DollarSign, to: "/income", mod: "income" },
    { key: "expenses", icon: CreditCard, to: "/expenses", mod: "expenses" }, { key: "recurringExpenses", icon: Repeat, to: "/recurring", mod: "recurring" }, { key: "extraordinary", icon: AlertCircle, to: "/extraordinary", mod: "extraordinary" },
    { key: "reconciliation", icon: Scale, to: "/reconciliation", mod: "reconciliation" },
  ] },
];

// Sección Contabilidad (GL) — inyectada por Sidebar solo si gl_enabled. Items gated por can(mod,"view").
export const ACCOUNTING_SECTION: NavSection = { title: "accounting", icon: BookOpen, items: [
  { key: "chartOfAccounts", icon: BookMarked, to: "/accounting/chart", mod: "accounting" }, { key: "generalLedger", icon: ScrollText, to: "/accounting/journal", mod: "accounting" }, { key: "accountsReceivable", icon: HandCoins, to: "/accounts-receivable", mod: "accounts_receivable" }, { key: "accountsPayable", icon: Receipt, to: "/accounting/payables", mod: "accounting" }, { key: "incomeStatement", icon: TrendingUp, to: "/accounting/income-statement", mod: "accounting" }, { key: "balanceSheet", icon: Scale, to: "/accounting/balance-sheet", mod: "accounting" }, { key: "cashFlow", icon: Banknote, to: "/accounting/cash-flow", mod: "accounting" }, { key: "periodClose", icon: Lock, to: "/accounting/period-close", mod: "accounting" }] };

// Sección Landing — inyectada por Sidebar solo si landingEnabled && CEO. mod:"settings" pasa el filtro CEO.
export const LANDING_SECTION: NavSection = { title: "landing", icon: Palette, items: [
  { key: "landingStyle", icon: LayoutTemplate, to: "/settings/landing/style", mod: "settings" }, { key: "landingAbout", icon: Users, to: "/settings/landing/about", mod: "settings" }, { key: "landingSiteSettings", icon: SlidersHorizontal, to: "/settings/landing/config", mod: "settings" }, { key: "landingServicePages", icon: Layers, to: "/settings/landing/service-pages", mod: "settings" }, { key: "landingCategories", icon: Tags, to: "/settings/landing/categories", mod: "settings" },
  { key: "products", icon: Package, to: "/settings/landing/products", mod: "settings" }, { key: "services", icon: Wrench, to: "/settings/landing/services", mod: "settings" }, { key: "packages", icon: Boxes, to: "/settings/landing/packages", mod: "settings" },
  { key: "testimonials", icon: Quote, to: "/settings/landing/testimonials", mod: "settings" }, { key: "faqs", icon: HelpCircle, to: "/settings/landing/faqs", mod: "settings" }, { key: "landingOrderForms", icon: FileInput, to: "/settings/landing/order-forms", mod: "settings" },
  { key: "landingCoupons", icon: Ticket, to: "/settings/landing/coupons", mod: "settings" }, { key: "landingPaymentMethods", icon: CreditCard, to: "/settings/landing/payment-methods", mod: "settings" }, { key: "landingOffers", icon: Sparkles, to: "/settings/landing/ofertas", mod: "settings" }, { key: "landingLegal", icon: ScrollText, to: "/settings/landing/legal", mod: "settings" }] };

// Campañas y Analytics: grupos propios (el sitio web ≠ las campañas ≠ la medición). Mismo gate que LANDING.
export const CAMPAIGNS_SECTION: NavSection = {
  title: "landingCampaigns", icon: Megaphone,
  items: [{ key: "landingCampaigns", icon: Megaphone, to: "/campanas", mod: "settings" }],
};
export const ANALYTICS_SECTION: NavSection = {
  title: "landingAnalytics", icon: BarChart3,
  items: [{ key: "landingAnalytics", icon: BarChart3, to: "/settings/landing/analytics", mod: "settings" }],
};

// Reportes: grupo propio. RRHH: expediente/nómina/evaluaciones/capacitación/observaciones/notificaciones (Soporte salió a ítem suelto).
export const REPORTS_SECTION: NavSection = { title: "reports", icon: FileText, items: [{ key: "reports", icon: BarChart3, to: "/reports", mod: "reports" }] };
export const HR_SECTION: NavSection = { title: "hr", icon: Users, items: [
  { key: "recruitment", icon: UserPlus, to: "/recruitment", mod: "settings" }, { key: "onboarding", icon: ClipboardList, to: "/onboarding" }, { key: "team", icon: Users, to: "/settings-team", mod: "settings" }, { key: "attendance", icon: Clock, to: "/attendance" }, { key: "leave", icon: CalendarOff, to: "/leave" }, { key: "payroll", icon: Banknote, to: "/payroll", mod: "payroll" }, { key: "evaluations", icon: ClipboardCheck, to: "/evaluations", mod: "evaluations" },
  { key: "training", icon: GraduationCap, to: "/training", mod: "training" }, { key: "observations", icon: NotebookPen, to: "/observations", mod: "observations" },
  { key: "notifications", icon: Bell, to: "/notifications" }] };
export const MANAGEMENT_SECTION: NavSection = { title: "management", icon: Briefcase, items: [{ key: "documents", icon: FileCheck, to: "/documents", mod: "documents" }, { key: "officialForms", icon: FileText, to: "/official-forms", mod: "documents" }] }; export const REDES_SECTION: NavSection = { title: "navRedes", icon: Share2, items: [{ key: "redesCorreoCorp", icon: Mail, to: "/redes", mod: "redes" }, { key: "redesGoogleWs", icon: Globe, to: "/redes/google", mod: "redes" }] };
