import { Link } from "@tanstack/react-router";
import { ShoppingBag, ClipboardList, LifeBuoy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";

// 3 accesos rápidos (DS R1): Catálogo (dentro del portal) · Mis servicios · Soporte.
type QA = { key: TranslationKey; icon: LucideIcon; to?: "/portal/catalog" | "/portal/services" | "/portal/support"; href?: string };
const ACTIONS: QA[] = [
  { key: "pCatalog", icon: ShoppingBag, to: "/portal/catalog" },
  { key: "navServices", icon: ClipboardList, to: "/portal/services" },
  { key: "navSupport", icon: LifeBuoy, to: "/portal/support" },
];
const CLS = "flex flex-1 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center";

export function PortalQuickActions() {
  const { t } = useI18n();
  return (
    <div className="flex gap-3">
      {ACTIONS.map((a) => {
        const Icon = a.icon;
        const body = <><Icon className="h-6 w-6 text-primary" /><span className="text-xs font-semibold text-foreground">{t(a.key)}</span></>;
        return a.to
          ? <Link key={a.key} to={a.to} className={CLS}>{body}</Link>
          : <a key={a.key} href={a.href} className={CLS}>{body}</a>;
      })}
    </div>
  );
}
