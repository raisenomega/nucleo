import { HelpCircle, LayoutDashboard, Bot, Building2, Inbox, LayoutList, Target, Zap, ArrowRight, DollarSign, MessageSquare, Lightbulb, FileText, Scale, CalendarCheck, CalendarClock, BarChart3, Megaphone, ShieldCheck, ListChecks, Gauge, LifeBuoy, Tag, Wallet } from "lucide-react";
import type { NavSection } from "@shared/components/sidebar.nav";

// Grupos del sidebar del SUPERADMIN (plataforma) — reemplazan los grupos de tenant. Solo se renderizan cuando
// isSuperAdmin, así que los items no llevan `mod` (siempre visibles). /web/* y /tenants son placeholders (S4-S6).
export const SUPERADMIN_SECTIONS: NavSection[] = [
  { title: "saPlatform", icon: LayoutDashboard, items: [
    { key: "panel", icon: LayoutDashboard, to: "/dashboard" },
    { key: "agentes", icon: Bot, to: "/agentes" },
    { key: "agentBacklog", icon: ListChecks, to: "/agent-backlog" },
    { key: "agentQuality", icon: Gauge, to: "/agent-quality" },
    { key: "agentReport", icon: FileText, to: "/agent-report" },
    { key: "aiLedger", icon: DollarSign, to: "/ai-ledger" },
    { key: "saTenants", icon: Building2, to: "/tenants" },
    { key: "saPlanes", icon: Tag, to: "/planes" },
    { key: "saIngresos", icon: Wallet, to: "/platform/ingresos" },
    { key: "officialForms", icon: FileText, to: "/official-forms" },
    { key: "helpCenter", icon: LifeBuoy, to: "/centro-ayuda" },
  ] },
  { title: "saSiteWeb", icon: FileText, items: [
    { key: "webSections", icon: LayoutList, to: "/web/secciones" },
    { key: "webHero", icon: Target, to: "/web/hero" },
    { key: "webFeatures", icon: Zap, to: "/web/features" },
    { key: "webProcess", icon: ArrowRight, to: "/web/proceso" },
    { key: "webPricing", icon: DollarSign, to: "/web/precios" },
    { key: "webTestimonials", icon: MessageSquare, to: "/web/testimonios" },
    { key: "webSolutions", icon: Lightbulb, to: "/web/soluciones" },
    { key: "webFaq", icon: HelpCircle, to: "/web/faq" },
    { key: "webFooter", icon: FileText, to: "/web/footer" },
    { key: "webLegal", icon: Scale, to: "/web/legales" },
    { key: "saLeadsCommercial", icon: Inbox, to: "/web/leads" },
    { key: "webReservations", icon: CalendarCheck, to: "/web/reservas" },
    { key: "webAvailability", icon: CalendarClock, to: "/web/disponibilidad" },
  ] },
  { title: "webCampaigns", icon: Megaphone, items: [{ key: "webCampaigns", icon: Megaphone, to: "/web/campanas" }] },
  { title: "saAnalytics", icon: BarChart3, items: [{ key: "saAnalytics", icon: BarChart3, to: "/platform/analytics" }] },
  { title: "saSecurity", icon: ShieldCheck, items: [{ key: "saSecurity", icon: ShieldCheck, to: "/security" }] },
  // Sin grupo "Configuración": el acceso a /settings es el engranaje del footer del sidebar (SidebarUser),
  // que ya existe. Tener ambos duplicaba la misma entrada.
];
